import io
import json
import unittest
from unittest.mock import patch
from urllib.error import URLError

from PIL import Image

from vericlaim.vision import InvalidPhoto, VisionUnavailable, inspect_photo


class VisionTests(unittest.TestCase):
    def setUp(self):
        buf = io.BytesIO()
        Image.new("RGB", (32, 24)).save(buf, format="PNG")
        self.photo = buf.getvalue()

    @patch("vericlaim.vision.urlopen")
    def test_model_finding_becomes_image_evidence(self, request):
        prediction = {"findings": [{
            "damage_type": "dent", "vehicle_part": "door", "confidence": 0.8,
            "box": [100, 200, 300, 400],
        }]}
        request.return_value = io.StringIO(json.dumps({"message": {"content": json.dumps(prediction)}}))

        result = inspect_photo(self.photo)

        self.assertEqual(result["image"], {"width": 32, "height": 24})
        finding = result["findings"][0]
        self.assertEqual(finding["source_type"], "image")
        self.assertEqual(finding["attributes"]["box"], [100, 200, 300, 400])
        self.assertTrue(json.loads(request.call_args.args[0].data)["messages"][0]["images"])

    def test_invalid_photo_is_rejected(self):
        with self.assertRaises(InvalidPhoto):
            inspect_photo(b"invalid image")

    @patch("vericlaim.vision.urlopen", side_effect=URLError("offline"))
    def test_unavailable_model_is_reported(self, _request):
        with self.assertRaises(VisionUnavailable):
            inspect_photo(self.photo)
