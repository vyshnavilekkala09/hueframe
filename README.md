# Spreadly — Wedding Album Design Studio

Spreadly is being developed as a local-first wedding and event album design studio for photographers, with an initial focus on Indian wedding workflows.

## Current development status

This repository is under active phased development. The existing React/Vite interface is the starting point; advanced features are not represented as complete until implemented and tested.

### Available in the current frontend
- Photo selection with FastAPI palette extraction when the backend is running (browser fallback otherwise).
- Palette-inspired background treatments and template starters.
- Album-cover preview and browser-local project settings.
- PNG cover-preview export.

### Backend foundation
A FastAPI service provides image validation, palette extraction, and non-destructive image enhancement endpoints. See `backend/README.md`.

## Run the frontend locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

## Run the Python API locally

Requirements: Python 3.10 or newer.

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload
```

API documentation is available at http://127.0.0.1:8000/docs.

## Important limitations

- No user authentication or cloud sync yet.
- The current frontend project shelf stores project settings in the current browser; uploaded image files are not yet persisted with projects.
- Current PNG output is a cover preview, not a print-ready multi-page album.
- Blemish removal, face-aware retouching, segmentation, automatic layout generation, flipbook, PDF, and PSD export are planned modules, not claimed as implemented.
- No payment gateway and no deployment are configured.

## Development principles

- Preserve original photographs; all processing returns a new output.
- Keep image-processing functions modular and expose health-checked API endpoints.
- Do not train on user photographs without explicit permission.
- Prefer deterministic, testable image processing and clearly label unavailable model-backed capabilities.
