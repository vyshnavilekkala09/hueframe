# Spreadly image API

A local FastAPI service for deterministic, non-destructive image operations.

## Start

From the repository root:

```bash
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload
```

Open http://127.0.0.1:8000/docs.

## Endpoints

- `GET /health` — service health.
- `POST /api/v1/images/palette` — accepts a multipart `file` and returns dimensions plus up to five dominant colors. EXIF orientation is applied before analysis.
- `POST /api/v1/images/enhance` — accepts a multipart `file` plus brightness, contrast, saturation, and sharpness values (0–3). Returns a new PNG; the original upload is never overwritten.

Supported inputs: JPEG, PNG, WebP; 25 MB per image. This first backend slice uses Pillow's real image-processing functions. It does not claim AI blemish detection, face recognition, segmentation, or generative inpainting.
