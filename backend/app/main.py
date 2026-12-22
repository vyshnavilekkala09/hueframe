from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.images import router as images_router

app = FastAPI(
    title="Spreadly API",
    version="0.1.0",
    description="Local image-processing API for the Spreadly wedding album studio.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(images_router, prefix="/api/v1")


@app.get("/health", tags=["system"])
async def health():
    return {"status": "ok", "service": "spreadly-api", "version": "0.1.0"}
