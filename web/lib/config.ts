// Where the FastAPI engine runs. Server components call it directly; the browser goes through the /api rewrite.
export const API_URL = process.env.VERICLAIM_API_URL ?? 'http://127.0.0.1:8000';
