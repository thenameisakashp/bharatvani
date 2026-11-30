"""Complaint understanding endpoint for BharatVani."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..services.complaint_understanding import analyze_complaint

router = APIRouter(prefix="/voice", tags=["voice"])

class ComplaintVoiceInput(BaseModel):
    description: str
    category: str | None = None
    language: str = "en-IN"
    location_data: dict | None = None
    photo_data: bool = False

@router.post("/analyze")
async def analyze_voice_complaint(input: ComplaintVoiceInput):
    """Analyze voice-provided complaint info."""
    return analyze_complaint(
        description=input.description,
        category=input.category,
        language=input.language,
        location_data=input.location_data,
        photo_data=input.photo_data
    )
