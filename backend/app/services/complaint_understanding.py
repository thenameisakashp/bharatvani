"""Complaint understanding engine with structured output."""
import os
import re
from .voice_service import voice_capabilities
from ..classifier import classify_complaint

# Department mapping based on category
DEPARTMENT_MAPPING = {
    "Garbage not collected": "Solid Waste Management Department",
    "Road damage / pothole": "Roads & Infrastructure Department",
    "Drainage overflow": "Water & Sewerage Department",
    "Broken streetlight": "Electrical / Street Lighting Department",
    "Water leakage": "Water Supply Department",
    "Public sanitation": "Public Health & Sanitation Department",
    "Other": "General Civic Services"
}

# Keywords for extracting location from voice text
LOCATION_KEYWORDS = [
    "near", "at", "in", "on", "by", "next to", "opposite", "behind",
    "cross", "junction", "signal", "main road", "street", "lane",
    "circle", "chowk", "nagar", "layout", "colony", "area", "zone",
    "sector", "block", "phase", "extension", "road", "marg", "path"
]

# Required fields for a complete complaint

REQUIRED_FIELDS = {
    "description": "What is the issue?",
    "category": "Issue category",
    "location": "Where is the problem?",
    "photo": "Photo evidence (optional)"
}

def extract_location_from_text(text: str) -> str | None:
    """Extract location hints from voice text."""
    if not text:
        return None
    
    text_lower = text.lower()
    for keyword in LOCATION_KEYWORDS:
        if keyword in text_lower:
            # Find the context around the keyword
            idx = text_lower.index(keyword)
            start = max(0, idx - 20)
            end = min(len(text), idx + len(keyword) + 30)
            context = text[start:end].strip()
            return context
    return None


def has_location_info(text: str, location_data: dict) -> bool:
    """Check if location information is available."""
    if location_data and location_data.get("latitude") and location_data.get("longitude"):
        return True
    if extract_location_from_text(text):
        return True
    return False

def has_photo(photo_data) -> bool:
    """Check if photo is provided."""
    return photo_data is not None

def analyze_complaint(
    description: str,
    category: str | None = None,
    language: str = "en-IN",
    location_data: dict | None = None,
    photo_data=None
) -> dict:
    
    """
    Analyze complaint and return structured understanding.

    Returns:
        dict with keys:
        - category: detected category
        - confidence: float 0-1
        - missing_information: list of missing required fields
        - department: assigned department
        - extracted_location: location hint from text
        - is_complete: bool
    """
    # Detect category if not provided
    if not category or category == "Other":
        detected_category = classify_complaint(description)
        confidence = 0.7  # Local classifier base confidence
    else:
        detected_category = category
        confidence = 0.9  # User provided category


    # Extract location from voice text
    extracted_location = extract_location_from_text(description)

    # Check required fields
    missing = []
    if len(description.strip()) < 8:
        missing.append("description")
    if not detected_category or detected_category == "Other":
        missing.append("category")
    if not has_location_info(description, location_data):
        missing.append("location")
    # photo is optional

    is_complete = len(missing) == 0
    # Determine department
    department = DEPARTMENT_MAPPING.get(detected_category, "General Civic Services")

    return {
        "category": detected_category,
        "confidence": confidence,
        "missing_information": missing,
        "department": department,
        "extracted_location": extracted_location,
        "is_complete": is_complete,
        "language": language,
        "has_photo": has_photo(photo_data)
    }

def format_understanding_for_speech(understanding: dict, t) -> str:
    """Format the understanding for text-to-speech readback."""
    parts = []

    # What was understood
    parts.append(t("understoodIssue"))
    parts.append(f"{understanding['category']}.")

    if understanding['extracted_location']:
        parts.append(t("understoodLocation"))
        parts.append(f"{understanding['extracted_location']}.")
    elif understanding.get('has_location_data'):
        parts.append(t("understoodLocationGPS"))
    else:
        parts.append(t("missingLocation"))

    if understanding['has_photo']:
        parts.append(t("understoodPhoto"))
    else:
        parts.append(t("noPhoto"))

    if understanding['missing_information']:
        parts.append(t("missingInfo"))
        for field in understanding['missing_information']:
            parts.append(t(f"missing_{field}"))
    else:
        parts.append(t("allInfoComplete"))

    parts.append(t("confirmSubmit"))

    return " ".join(parts)


def get_voice_capabilities():
    """Get browser voice capabilities status."""
    return voice_capabilities()