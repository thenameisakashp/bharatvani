export function getSpeechRecognition() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function speechSupport() {
  const Recognition = getSpeechRecognition();
  return {
    recognition: Boolean(Recognition),
    synthesis: typeof window !== "undefined" && "speechSynthesis" in window
  };
}

export function startListening(language = "en-IN", onResult, onError, onEnd) {
  const Recognition = getSpeechRecognition();
  if (!Recognition) {
    throw new Error("speech-unavailable");
  }
  const recognition = new Recognition();
  recognition.lang = language;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;
  let finalText = "";
  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const text = event.results[i][0]?.transcript || "";
      if (event.results[i].isFinal) finalText += `${text} `;
      else interim += text;
    }
    onResult?.((finalText + interim).trim(), { final: Boolean(event.results[event.results.length - 1]?.isFinal), interim: Boolean(interim) });
  };
  recognition.onerror = (event) => onError?.(event.error || "unknown");
  recognition.onend = () => onEnd?.();
  recognition.start();
  return recognition;
}

export function speak(text, language = "en-IN") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  const voices = window.speechSynthesis.getVoices();
  const base = language.split("-")[0].toLowerCase();
  utterance.voice = voices.find(v => v.lang.toLowerCase() === language.toLowerCase())
    || voices.find(v => v.lang.toLowerCase().startsWith(base)) || null;
  window.speechSynthesis.speak(utterance);
  return true;
}
