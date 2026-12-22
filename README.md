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
\n## Face preservation policy\n\n- Default behavior is **Preserve original faces**.\n- No generative AI face editing, facial reconstruction, facial reshaping, beauty filters, automatic complexion changes, or automatic facial enhancement is implemented or permitted.\n- Current Pillow adjustments are conventional whole-image brightness/contrast/color/sharpness operations. They are not face-aware and are never applied automatically on upload.\n- Future manual blemish/healing and smoothing tools must be opt-in, intensity-controlled, non-destructive adjustment layers with before/after, undo and redo. Background removal/replacement must keep the original person/face pixels unchanged.\n- Customer photographs must not be used for model training without explicit permission.\n\n## Background document architecture\n\nThe frontend uses the shared `spreadly.design` versioned document shape in `src/lib/designDocument.js`. Background documents store editable background properties, separate decorative layer metadata, category, and face-preservation metadata. The Background Library, Builder and My Backgrounds are separate workspaces. Saved backgrounds are currently stored in browser local storage. The initial library presets are replaceable sample assets, not a complete production asset catalog.\n

## Multi-page album editor

The Album Editor is a separate workspace for 12 × 36 inch wedding spreads. It includes selectable composition layouts, multiple pages, duplicate/delete page actions, photo slots, auto-fill from uploaded photos, per-page backgrounds, apply-background-to-all-pages, and a protected but editable title/subtitle layer with horizontal and vertical placement controls. PNG export uses a 3600 × 1200 canvas and mirrors the selected page composition. This is an early editor foundation; advanced drag handles, crop/zoom per photo, full ornament libraries, print bleed/safe zones, layered PSD export, and project persistence for page documents are still future work.

## Asset licensing gate

See [docs/ASSET-LICENSING.md](docs/ASSET-LICENSING.md). Do not bundle third-party assets unless the licence explicitly permits commercial use, modification, and redistribution inside software or a template library. Commercial use in a finished album alone is not sufficient.
