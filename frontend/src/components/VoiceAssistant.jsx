import { useEffect, useRef, useState, useCallback } from "react";
import { Mic, Square, Volume2, AlertCircle, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { startListening, speak, speechSupport } from "../services/voice";
import { useLanguage } from "../i18n.jsx";
import { analyzeVoiceComplaint } from "../services/api";
import { registerComplaint } from "../services/api";

export default function VoiceAssistant({ value, onChange, language = "en-IN", onComplaintCreated }) {
  const { t } = useLanguage();
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const [support, setSupport] = useState({ recognition: false, synthesis: false });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [conversationPhase, setConversationPhase] = useState("idle"); // idle, analyzing, asking, confirming, submitting, completed
  const [lastAnalysis, setLastAnalysis] = useState(null);
  const [pendingQuestion, setPendingQuestion] = useState(null);
  const recognitionRef = useRef(null);
  const latestValue = useRef(value);
  const finalText = useRef("");
  const capturedText = useRef("");
  const dictationBase = useRef("");
  const isProcessing = useRef(false);

  useEffect(() => { latestValue.current = value }, [value]);
  useEffect(() => {
    setSupport(speechSupport());
    return () => { try { recognitionRef.current?.abort() } catch { }; if (typeof window !== "undefined") window.speechSynthesis?.cancel() }
  }, []);
  useEffect(() => { if (listening && recognitionRef.current) { try { recognitionRef.current.abort() } catch { }; recognitionRef.current = null; setListening(false); setMessage(t("languageChanged")) } }, [language]);

  // Format understanding for speech (frontend version of backend's format_understanding_for_speech)
  const formatUnderstandingForSpeech = useCallback((understanding) => {
    const parts = [];
    parts.push(t("understoodIssue"));
    parts.push(`${understanding.category}.`);

    if (understanding.extracted_location) {
      parts.push(t("understoodLocation"));
      parts.push(`${understanding.extracted_location}.`);
    } else if (understanding.has_location_data) {
      parts.push(t("understoodLocationGPS"));
    } else {
      parts.push(t("missingLocation"));
    }

    if (understanding.has_photo) {
      parts.push(t("understoodPhoto"));
    } else {
      parts.push(t("noPhoto"));
    }

    if (understanding.missing_information && understanding.missing_information.length > 0) {
      parts.push(t("missingInfo"));
      for (const field of understanding.missing_information) {
        parts.push(t(`missing_${field}`));
      }
    } else {
      parts.push(t("allInfoComplete"));
    }

    parts.push(t("confirmSubmit"));
    return parts.join(" ");
  }, [t]);

  // Ask for specific missing information
  const askForMissingInfo = useCallback((missingFields) => {
    if (missingFields.includes("description")) {
      speak(t("assistantAskMore"), language);
      setPendingQuestion("description");
    } else if (missingFields.includes("category")) {
      speak(t("missing_category"), language);
      setPendingQuestion("category");
    } else if (missingFields.includes("location")) {
      speak(t("missing_location"), language);
      setPendingQuestion("location");
    }
    setConversationPhase("asking");
  }, [language, t]);

  // Process user's response to a question
  const processResponse = useCallback(async (responseText) => {
    if (!lastAnalysis) return;

    const updatedDescription = `${latestValue.current} ${responseText}`.trim();
    latestValue.current = updatedDescription;
    onChange(updatedDescription);

    // Re-analyze with updated description
    await analyzeWithDescription(updatedDescription);
  }, [lastAnalysis, onChange]);

  // Main analysis function
  const analyzeWithDescription = useCallback(async (description) => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    setIsAnalyzing(true);
    setMessage(t("assistantThinking"));
    setConversationPhase("analyzing");

    try {
      const result = await analyzeVoiceComplaint({
        description,
        language
      });

      setLastAnalysis(result);
      console.log("Analysis:", result);

      if (result.is_complete) {
        // All info complete - read back summary and ask for confirmation
        const summary = formatUnderstandingForSpeech(result);
        speak(summary, language);
        setConversationPhase("confirming");
      } else {
        // Ask for missing information
        askForMissingInfo(result.missing_information);
      }
    } catch (e) {
      console.error(e);
      setMessage(t("assistantError"));
      speak(t("assistantError"), language);
      setConversationPhase("idle");
    } finally {
      setIsAnalyzing(false);
      isProcessing.current = false;
    }
  }, [language, t, formatUnderstandingForSpeech, askForMissingInfo]);

  // Submit the complaint
  const submitComplaint = useCallback(async () => {
    if (!lastAnalysis) return;

    setConversationPhase("submitting");
    setMessage(t("submitting"));

    try {
      // Build complaint payload from collected data
      const payload = new FormData();
      payload.append("description", latestValue.current);
      payload.append("category", lastAnalysis.category);
      payload.append("language", language);
      // Note: location and photo would need to be collected separately in a real implementation
      // For now, we submit with what we have

      const result = await registerComplaint(payload);

      setMessage(t("complaintRegistered"));
      speak(`${t("assistantSuccess")} ${result.complaint_id}`, language);
      setConversationPhase("completed");

      if (onComplaintCreated) {
        onComplaintCreated(result);
      }
    } catch (e) {
      console.error(e);
      setMessage(t("submitFailed"));
      speak(t("assistantError"), language);
      setConversationPhase("idle");
    }
  }, [lastAnalysis, language, t, onComplaintCreated]);

  // Handle confirmation response
  const handleConfirmation = useCallback((text) => {
    const lowerText = text.toLowerCase();
    const yesKeywords = [t("assistantConfirmYes").toLowerCase(), "yes", "haan", "ha", "houdu", "amma", "aav", "aam", "seri", "ok", "okay", "submit", "salli", "sallisu"];
    const noKeywords = [t("assistantConfirmNo").toLowerCase(), "no", "nahi", "nah", "illa", "no", "cancel", "stop"];

    if (yesKeywords.some(k => lowerText.includes(k))) {
      submitComplaint();
    } else if (noKeywords.some(k => lowerText.includes(k))) {
      speak(t("assistantAskMore"), language);
      setConversationPhase("asking");
      setPendingQuestion("description");
    } else {
      // Didn't understand, ask again
      speak(t("confirmSubmit"), language);
    }
  }, [t, language, submitComplaint]);

  // Listen for voice input
  const listen = useCallback(() => {
    if (!support.recognition) { setMessage(t("speechUnavailable")); return }
    if (isProcessing.current) return;

    finalText.current = "";
    capturedText.current = "";
    dictationBase.current = latestValue.current.trim();
    setMessage(t("listening"));

    try {
      recognitionRef.current = startListening(language, (text, meta) => {
        capturedText.current = text;
        const updatedText = `${dictationBase.current ? dictationBase.current + " " : ""}${text}`.trim();
        onChange(updatedText);

        if (meta?.final) {
          finalText.current = text;
          setMessage(t("voiceCaptured"));

          // Process based on conversation phase
          if (conversationPhase === "idle" || conversationPhase === "asking") {
            if (conversationPhase === "asking" && pendingQuestion) {
              processResponse(text);
            } else {
              analyzeWithDescription(updatedText);
            }
          } else if (conversationPhase === "confirming") {
            handleConfirmation(text);
          }
        } else if (text) {
          setMessage(text);
        }
      }, err => {
        setMessage(t(`speechError_${err}`) || t("speechError_unknown"));
        setListening(false);
        recognitionRef.current = null
      }, () => {
        setListening(false);
        recognitionRef.current = null;
        if (!finalText.current) setMessage(capturedText.current ? t("voiceCaptured") : t("listeningEnded"));
      });
      setListening(true);
    } catch (error) {
      recognitionRef.current = null;
      setMessage(error.message === "speech-unavailable" ? t("speechUnavailable") : t("speechError_unknown"));
      setListening(false)
    }
  }, [support.recognition, language, t, onChange, conversationPhase, pendingQuestion, processResponse, analyzeWithDescription, handleConfirmation]);

  const stop = useCallback(() => {
    try { recognitionRef.current?.stop() } catch { };
    setListening(false)
  }, []);

  const readInstructions = useCallback(() => {
    if (!speak(t("speakNaturally"), language)) setMessage(t("ttsUnavailable"))
  }, [language, t]);

  // Greet user on first load
  useEffect(() => {
    if (conversationPhase === "idle") {
      speak(t("assistantGreeting"), language);
      setConversationPhase("idle");
    }
  }, []);

  // Visual indicator for conversation phase
  const getPhaseIcon = () => {
    switch (conversationPhase) {
      case "analyzing": return <Loader2 size={20} className="spin" />;
      case "asking": return <AlertCircle size={20} />;
      case "confirming": return <AlertCircle size={20} />;
      case "submitting": return <Loader2 size={20} className="spin" />;
      case "completed": return <CheckCircle2 size={20} />;
      default: return <Mic size={24} />;
    }
  };

  const getPhaseColor = () => {
    switch (conversationPhase) {
      case "completed": return "var(--success)";
      case "analyzing":
      case "submitting": return "var(--primary)";
      case "asking":
      case "confirming": return "var(--warning)";
      default: return listening ? "var(--danger)" : "var(--primary)";
    }
  };

  return (
    <section className="voice-panel">
      <div className="voice-copy">
        <span className="eyebrow">{t("voiceFirst")}</span>
        <h3>{t("tellUs")}</h3>
        <p>{t("speakNaturally")}</p>
      </div>

      <div className="conversation-status" style={{ color: getPhaseColor() }}>
        <span className="phase-indicator">
          {getPhaseIcon()}
          <span className="phase-text">
            {conversationPhase === "analyzing" && t("assistantThinking")}
            {conversationPhase === "asking" && t("assistantAskMore")}
            {conversationPhase === "confirming" && t("confirmSubmit")}
            {conversationPhase === "submitting" && t("submitting")}
            {conversationPhase === "completed" && t("complaintRegistered")}
            {conversationPhase === "idle" && (listening ? t("listening") : t("tapMic"))}
          </span>
        </span>
      </div>

      <button
        type="button"
        className={`mic-button ${listening ? "recording" : ""} ${conversationPhase === "completed" ? "completed" : ""}`}
        onClick={listening ? stop : listen}
        disabled={isAnalyzing || isProcessing.current || conversationPhase === "submitting"}
        aria-label={listening ? t("stopRecording") : t("startVoice")}
      >
        {getPhaseIcon()}
      </button>

      <div className="voice-status" role="status" aria-live="polite">
        {message || (support.recognition ? t("tapMic") : t("speechUnavailableShort"))}
      </div>

      <div className="voice-capability">
        {support.recognition ? t("speechInputAvailable") : t("speechInputDepends")} ·
        {support.synthesis ? t("speechReadAloudAvailable") : t("speechReadAloudUnavailable")}
      </div>

      <button type="button" className="text-button" onClick={readInstructions}>
        <Volume2 size={14} />{t("hearInstructions")}
      </button>

      {conversationPhase === "completed" && (
        <div className="voice-success">
          <CheckCircle2 size={20} />
          <span>{t("assistantSuccess")}</span>
        </div>
      )}
    </section>
  );
}
