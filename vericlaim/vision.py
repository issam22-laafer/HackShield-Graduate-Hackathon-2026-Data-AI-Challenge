"""Local Ollama inference for synthetic claim photos."""

import base64
import io
import json
import os
from time import perf_counter
from urllib.error import URLError
from urllib.request import Request, urlopen

from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, Field, ValidationError

MAX_BYTES = 8 * 1024 * 1024
MAX_PIXELS = 20_000_000


class InvalidPhoto(ValueError):
    pass


class VisionUnavailable(RuntimeError):
    pass


class Finding(BaseModel):
    damage_type: str = Field(min_length=1, max_length=40)
    vehicle_part: str = Field(min_length=1, max_length=60)
    confidence: float = Field(ge=0, le=1)
    box: tuple[int, int, int, int]


class Findings(BaseModel):
    findings: list[Finding] = Field(max_length=12)


def prepare_photo(data: bytes) -> tuple[bytes, int, int]:
    if not data or len(data) > MAX_BYTES:
        raise InvalidPhoto("Provide a JPEG or PNG up to 8 MiB.")
    try:
        with Image.open(io.BytesIO(data), formats=["JPEG", "PNG"]) as original:
            if original.width * original.height > MAX_PIXELS:
                raise InvalidPhoto("Use a photo of at most 20 megapixels.")
            image = ImageOps.exif_transpose(original).convert("RGB")
            image.thumbnail((1280, 1280))
            output = io.BytesIO()
            image.save(output, format="PNG")
            return output.getvalue(), image.width, image.height
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise InvalidPhoto("The photo is not a readable JPEG or PNG.") from exc


def inspect_photo(data: bytes) -> dict:
    photo, width, height = prepare_photo(data)
    model = os.getenv("VERICLAIM_VISION_MODEL", "gemma4:e4b")
    payload = {
        "model": model,
        "stream": False,
        "format": Findings.model_json_schema(),
        "options": {"temperature": 0},
        "messages": [{
            "role": "user",
            "content": (
                "Inspect this vehicle photo. List only clearly visible physical damage. "
                "Use an empty findings array if damage cannot be identified. "
                "For each finding identify the damage type, vehicle part, and confidence. "
                "Use box coordinates [left, top, right, bottom], integers from 0 to 1000 "
                "relative to the upright photo. Do not infer cause, repair cost, or fraud."
            ),
            "images": [base64.b64encode(photo).decode("ascii")],
        }],
    }
    request = Request("http://127.0.0.1:11434/api/chat", data=json.dumps(payload).encode(),
                      headers={"Content-Type": "application/json"})
    start = perf_counter()
    try:
        with urlopen(request, timeout=90) as response:
            raw = json.load(response)
        findings = Findings.model_validate_json(raw["message"]["content"]).findings
        for item in findings:
            left, top, right, bottom = item.box
            if not (0 <= left < right <= 1000 and 0 <= top < bottom <= 1000):
                raise ValueError("Invalid damage box")
    except (URLError, TimeoutError, OSError, KeyError, TypeError, ValueError, ValidationError) as exc:
        raise VisionUnavailable("Local vision model unavailable or returned invalid findings.") from exc

    return {
        "model": model,
        "latency_ms": round((perf_counter() - start) * 1000),
        "image": {"width": width, "height": height},
        "findings": [
            {
                "evidence_id": f"ev-photo-{index}",
                "source_type": "image",
                "source_ref": "submitted-photo",
                "claim": f"Possible {item.damage_type} on {item.vehicle_part}.",
                "confidence": item.confidence,
                "attributes": {
                    "damage_type": item.damage_type, "vehicle_part": item.vehicle_part,
                    "box": list(item.box), "model": model,
                },
            }
            for index, item in enumerate(findings, start=1)
        ],
    }
