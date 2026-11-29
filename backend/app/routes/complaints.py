import os, uuid, math
from pathlib import Path
from fastapi import APIRouter, Depends, Form, File, UploadFile, HTTPException
from sqlalchemy.orm import Session
from PIL import Image, UnidentifiedImageError
from io import BytesIO
from ..database import get_db
from ..models import Complaint
from ..services.ai_service import classify
from ..schemas import ComplaintOut

router = APIRouter(prefix="/complaints", tags=["complaints"])
BASE_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = Path(os.getenv("BHARATVANI_UPLOAD_DIR", BASE_DIR / "uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MAX_IMAGE_BYTES = 5 * 1024 * 1024
ALLOWED_FORMATS = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}
SUPPORTED_LANGUAGES = {
    "en-IN", "kn-IN", "hi-IN", "ta-IN", "te-IN", "ml-IN", "mr-IN", "bn-IN",
    "gu-IN", "pa-IN", "or-IN", "as-IN", "ur-IN", "sa-IN", "ks-IN", "kok-IN",
    "ne-IN", "sd-IN", "brx-IN", "doi-IN", "mni-IN", "sat-IN", "mai-IN"
}

def optional_float(value: str | None):
    if value in (None, ""):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise HTTPException(422, "Invalid location coordinate.")
    if not math.isfinite(number):
        raise HTTPException(422, "Location coordinate must be finite.")
    return number

def validate_coordinates(latitude, longitude, label):
    if (latitude is None) != (longitude is None):
        raise HTTPException(422, f"Both {label} latitude and longitude are required.")
    if latitude is not None and not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        raise HTTPException(422, f"Invalid {label} coordinates.")

@router.post("", response_model=ComplaintOut)
async def create_complaint(
    description: str = Form(...),
    category: str = Form(""),
    language: str = Form("en-IN"),
    problem_address: str = Form(""),
    problem_latitude: str = Form(""),
    problem_longitude: str = Form(""),
    problem_accuracy: str = Form(""),
    capture_method: str = Form("manual"),
    citizen_latitude: str = Form(""),
    citizen_longitude: str = Form(""),
    citizen_accuracy: str = Form(""),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db)
):
    description = description.strip()
    if len(description) < 8 or len(description) > 5000:
        raise HTTPException(422, "Description must contain 8 to 5000 characters.")
    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(422, "Unsupported language code.")
    if capture_method not in {"manual", "gps", "map"}:
        raise HTTPException(422, "Invalid location capture method.")
    category = (category or "").strip()
    if not category:
        category = classify(description)["category"]
    if len(category) > 100:
        raise HTTPException(422, "Category is too long.")
    problem_lat = optional_float(problem_latitude)
    problem_lon = optional_float(problem_longitude)
    citizen_lat = optional_float(citizen_latitude)
    citizen_lon = optional_float(citizen_longitude)
    validate_coordinates(problem_lat, problem_lon, "problem location")
    validate_coordinates(citizen_lat, citizen_lon, "citizen reference location")
    problem_acc = optional_float(problem_accuracy)
    citizen_acc = optional_float(citizen_accuracy)
    if (problem_acc is not None and problem_acc < 0) or (citizen_acc is not None and citizen_acc < 0):
        raise HTTPException(422, "Location accuracy cannot be negative.")
    filename = None
    if image and image.filename:
        raw = await image.read(MAX_IMAGE_BYTES + 1)
        if len(raw) > MAX_IMAGE_BYTES:
            raise HTTPException(413, "Image must be 5 MB or smaller.")
        try:
            img = Image.open(BytesIO(raw))
            img.verify()
            fmt = img.format
        except (UnidentifiedImageError, OSError):
            raise HTTPException(415, "Uploaded file is not a valid image.")
        if fmt not in ALLOWED_FORMATS:
            raise HTTPException(415, "Only JPEG, PNG and WebP images are accepted.")
        filename = f"{uuid.uuid4().hex}{ALLOWED_FORMATS[fmt]}"
        (UPLOAD_DIR / filename).write_bytes(raw)

    complaint = Complaint(
        complaint_id=f"BV-{uuid.uuid4().hex[:16].upper()}",
        category=category[:100], description=description, language=language[:12],
        problem_address=problem_address[:500], problem_latitude=problem_lat,
        problem_longitude=problem_lon, problem_accuracy=problem_acc,
        capture_method=capture_method, citizen_latitude=citizen_lat,
        citizen_longitude=citizen_lon, citizen_accuracy=citizen_acc,
        image_filename=filename
    )
    db.add(complaint); db.commit(); db.refresh(complaint)
    return serialize(complaint)

@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(complaint_id: str, db: Session = Depends(get_db)):
    item = db.query(Complaint).filter(Complaint.complaint_id == complaint_id.upper()).first()
    if not item: raise HTTPException(404, "Complaint not found.")
    return serialize(item)

def serialize(item):
    return {
        "id": item.id, "complaint_id": item.complaint_id, "category": item.category,
        "description": item.description, "language": item.language, "status": item.status,
        "problem_address": item.problem_address, "problem_latitude": item.problem_latitude,
        "problem_longitude": item.problem_longitude,
        "image_url": f"/api/admin/images/{item.image_filename}" if item.image_filename else None,
        "created_at": item.created_at
    }
