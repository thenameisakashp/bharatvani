"""Transparent local fallback classifier; no external API key is required."""
KEYWORDS = {
    "Garbage not collected": ["garbage", "trash", "waste", "rubbish", "ಕಸ", "कचरा"],
    "Road damage / pothole": ["pothole", "road", "crater", "ರಸ್ತೆ", "गड्ढा"],
    "Drainage overflow": ["drain", "sewage", "drainage", "overflow", "ಚರಂಡಿ", "नाली"],
    "Broken streetlight": ["streetlight", "street light", "lamp", "light not working", "ದೀಪ", "बत्ती"],
    "Water leakage": ["water leak", "leakage", "pipe burst", "water supply", "ನೀರು", "पानी"],
    "Public sanitation": ["toilet", "sanitation", "dirty", "public hygiene", "ಸ್ವಚ್ಛತೆ", "सफाई"]
}

def classify_complaint(text: str) -> str:
    lowered = (text or "").lower()
    scores = {category: sum(1 for word in words if word in lowered) for category, words in KEYWORDS.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] else "Other"
