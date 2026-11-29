from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class StatusUpdate(BaseModel):
    status: str = Field(min_length=1, max_length=30)

class ComplaintOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    complaint_id: str
    category: str
    description: str
    language: str
    status: str
    problem_address: str
    problem_latitude: float | None = None
    problem_longitude: float | None = None
    image_url: str | None = None
    created_at: datetime
