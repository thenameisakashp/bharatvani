"""Optional AI integration placeholder. Local classifier is the safe default."""
import os
from ..classifier import classify_complaint

def classify(text: str) -> dict:
    # Add a provider call here only after setting up and testing an API key.
    # Main complaint registration works without any external model.
    provider_configured = bool(os.getenv("GEMINI_API_KEY"))
    return {
        "category": classify_complaint(text),
        "provider": "local-fallback",
        "external_ai_configured": provider_configured
    }
