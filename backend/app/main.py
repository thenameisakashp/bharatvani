import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routes import auth, complaints, location, admin, voice
from .services.voice_service import voice_capabilities

Base.metadata.create_all(bind=engine)
app = FastAPI(
    title="BharatVani API",
    description="Voice-first civic issue reporting prototype. Not connected to government systems.",
    version="1.1.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)
origins = [x.strip() for x in os.getenv(
    "BHARATVANI_CORS_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173"
).split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "X-Admin-Token"]
)
app.include_router(auth.router, prefix="/api")
app.include_router(complaints.router, prefix="/api")
app.include_router(location.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(voice.router, prefix="/api")

@app.get("/")
def root():
    return {"app": "BharatVani", "message": "API is running", "docs": "/api/docs"}

@app.get("/api/health")
def health():
    return {"status": "healthy", "service": "bharatvani-backend", "version": "1.1.0"}

@app.get("/api/voice/capabilities")
def voice_status():
    return voice_capabilities()

@app.get("/api/languages")
def language_status():
    return {
        "interface_languages": ["en-IN", "kn-IN", "hi-IN", "ta-IN", "te-IN"],
        "speech_language_options": [
            "en-IN", "kn-IN", "hi-IN", "ta-IN", "te-IN", "ml-IN", "mr-IN",
            "bn-IN", "gu-IN", "pa-IN", "or-IN", "as-IN", "ur-IN", "sa-IN",
            "ks-IN", "kok-IN", "ne-IN", "sd-IN", "brx-IN", "doi-IN", "mni-IN", "sat-IN", "mai-IN"
        ],
        "note": "Interface translations are currently complete for the five listed interface languages. Speech recognition and synthesis depend on browser/device support."
    }
