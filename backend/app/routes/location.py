from fastapi import APIRouter
router = APIRouter(prefix="/location", tags=["location"])

@router.get("/privacy")
def location_privacy():
    return {
        "policy": "Location is requested only after a user action and permission.",
        "background_tracking": False,
        "location_types": ["citizen_reference_location", "actual_problem_location"]
    }
