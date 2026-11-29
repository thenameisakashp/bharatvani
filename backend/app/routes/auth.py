from fastapi import APIRouter
router = APIRouter(prefix="/auth", tags=["authentication"])

@router.get("/status")
def auth_status():
    return {
        "enabled": False,
        "message": "Demo authentication is not enabled. Do not use real credentials."
    }
