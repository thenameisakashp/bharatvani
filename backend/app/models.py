from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from .database import Base

class Complaint(Base):
    __tablename__ = "complaints"
    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(String(24), unique=True, index=True, nullable=False)
    category = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    language = Column(String(12), default="en-IN")
    status = Column(String(30), default="Submitted", nullable=False)
    problem_address = Column(String(500), default="")
    problem_latitude = Column(Float, nullable=True)
    problem_longitude = Column(Float, nullable=True)
    problem_accuracy = Column(Float, nullable=True)
    capture_method = Column(String(20), default="manual")
    citizen_latitude = Column(Float, nullable=True)
    citizen_longitude = Column(Float, nullable=True)
    citizen_accuracy = Column(Float, nullable=True)
    image_filename = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
