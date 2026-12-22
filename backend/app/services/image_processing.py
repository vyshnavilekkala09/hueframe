from io import BytesIO
from PIL import Image, ImageEnhance, ImageOps, UnidentifiedImageError


class ImageProcessingError(ValueError):
    pass


def load_oriented_image(raw: bytes) -> Image.Image:
    try:
        image = Image.open(BytesIO(raw))
        image.verify()
        image = Image.open(BytesIO(raw))
        image = ImageOps.exif_transpose(image).convert("RGB")
        image.thumbnail((6000, 6000), Image.Resampling.LANCZOS)
        return image
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ImageProcessingError("The uploaded file is not a valid supported image.") from exc


def extract_palette(image: Image.Image, count: int = 5) -> list[str]:
    sample = image.copy()
    sample.thumbnail((240, 240), Image.Resampling.LANCZOS)
    quantized = sample.quantize(colors=count, method=Image.Quantize.MEDIANCUT)
    palette = quantized.getpalette() or []
    color_counts = sorted(quantized.getcolors() or [], reverse=True)
    colors = []
    for _, index in color_counts:
        offset = index * 3
        rgb = palette[offset:offset + 3]
        if len(rgb) == 3:
            color = "#{:02x}{:02x}{:02x}".format(*rgb)
            if color not in colors:
                colors.append(color)
        if len(colors) == count:
            break
    return colors


def enhance_image(
    image: Image.Image,
    brightness: float = 1.0,
    contrast: float = 1.0,
    saturation: float = 1.0,
    sharpness: float = 1.0,
) -> Image.Image:
    result = image.copy()
    result = ImageEnhance.Brightness(result).enhance(brightness)
    result = ImageEnhance.Contrast(result).enhance(contrast)
    result = ImageEnhance.Color(result).enhance(saturation)
    result = ImageEnhance.Sharpness(result).enhance(sharpness)
    return result
