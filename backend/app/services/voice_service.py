"""Voice is currently processed by browser speech APIs, not a server-side ASR/TTS model."""

SUPPORTED_SPEECH_LOCALES = [
    "en-IN", "kn-IN", "hi-IN", "ta-IN", "te-IN", "ml-IN", "mr-IN",
    "bn-IN", "gu-IN", "pa-IN", "or-IN", "as-IN", "ur-IN", "sa-IN",
    "ks-IN", "kok-IN", "ne-IN", "sd-IN", "brx-IN", "doi-IN", "mni-IN", "sat-IN", "mai-IN"
]

def voice_capabilities() -> dict:
    return {
        "transcription": "browser-web-speech-api",
        "text_to_speech": "browser-speech-synthesis",
        "server_audio_storage": False,
        "speech_language_options": SUPPORTED_SPEECH_LOCALES,
        "cloud_speech_provider": None,
        "note": "The browser/device decides which locales and voices are actually available. Cloud speech-to-speech is not configured in this build."
    }
