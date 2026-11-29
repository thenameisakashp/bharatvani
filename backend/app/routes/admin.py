import os
import secrets
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Header
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Complaint
from ..schemas import StatusUpdate
from .complaints import serialize

router = APIRouter(prefix="/admin", tags=["admin"])
VALID_STATUSES = {"Submitted", "Under Review", "Assigned", "Resolved"}
BASE_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = Path(os.getenv("BHARATVANI_UPLOAD_DIR", BASE_DIR / "uploads"))
ADMIN_TOKEN = os.getenv("BHARATVANI_ADMIN_TOKEN", "")

def require_admin(x_admin_token: str | None = Header(default=None)):
    if not ADMIN_TOKEN:
        raise HTTPException(503, "Admin access is disabled. Configure BHARATVANI_ADMIN_TOKEN.")
    if not x_admin_token or not secrets.compare_digest(x_admin_token, ADMIN_TOKEN):
        raise HTTPException(401, "A valid admin token is required.")
    return True

@router.get("/complaints")
def all_complaints(_: bool = Depends(require_admin), db: Session = Depends(get_db)):
    return [serialize(x) for x in db.query(Complaint).order_by(Complaint.created_at.desc()).all()]

@router.patch("/complaints/{complaint_pk}/status")
def change_status(complaint_pk: int, payload: StatusUpdate, _: bool = Depends(require_admin), db: Session = Depends(get_db)):
    if payload.status not in VALID_STATUSES:
        raise HTTPException(422, "Invalid status.")
    item = db.query(Complaint).filter(Complaint.id == complaint_pk).first()
    if not item:
        raise HTTPException(404, "Complaint not found.")
    item.status = payload.status
    db.commit()
    db.refresh(item)
    return serialize(item)

@router.get("/images/{filename}")
def get_image(filename: str, _: bool = Depends(require_admin)):
    if Path(filename).name != filename or ".." in filename:
        raise HTTPException(400, "Invalid filename.")
    path = UPLOAD_DIR / filename
    if not path.is_file():
        raise HTTPException(404, "Image not found.")
    return FileResponse(path)
