from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import Response
from app.services.image_processing import (
    ImageProcessingError,
    enhance_image,
    extract_palette,
    load_oriented_image,
)

router = APIRouter(prefix="/images", tags=["images"])
MAX_IMAGE_BYTES = 25 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}


async def read_image(file: UploadFile):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Use a JPG, PNG, or WebP image.")
    raw = await file.read(MAX_IMAGE_BYTES + 1)
    if len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 25 MB upload limit.")
    try:
        return load_oriented_image(raw)
    except ImageProcessingError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/palette")
async def palette(file: UploadFile = File(...)):
    image = await read_image(file)
    return {"width": image.width, "height": image.height, "colors": extract_palette(image, 5)}


@router.post("/enhance")
async def enhance(
    brightness: float = 1.0,
    contrast: float = 1.0,
    saturation: float = 1.0,
    sharpness: float = 1.0,
    file: UploadFile = File(...),
):
    values = (brightness, contrast, saturation, sharpness)
    if any(value < 0.0 or value > 3.0 for value in values):
        raise HTTPException(status_code=422, detail="Adjustment values must be between 0 and 3.")
    image = await read_image(file)
    try:
        output = enhance_image(image, brightness, contrast, saturation, sharpness)
        from io import BytesIO
        buffer = BytesIO()
        output.save(buffer, format="PNG", optimize=True)
        return Response(content=buffer.getvalue(), media_type="image/png", headers={
            "X-Spreadly-Processing": "pillow-nondestructive",
            "Cache-Control": "no-store",
        })
    except ImageProcessingError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
