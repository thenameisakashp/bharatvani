import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, AlertCircle } from "lucide-react";
import { startListening, speak, speechSupport } from "../services/voice";
import { useLanguage } from "../i18n.jsx";

export default function VoiceAssistant({ value, onChange, language = "en-IN" }) {
  const { t } = useLanguage();
  const [listening,setListening]=useState(false);
  const [message,setMessage]=useState("");
  const [support,setSupport]=useState({recognition:false,synthesis:false});
  const recognitionRef=useRef(null);
  const latestValue=useRef(value);
  const finalText=useRef("");
  const capturedText=useRef("");
  const dictationBase=useRef("");
  useEffect(()=>{latestValue.current=value},[value]);
  useEffect(()=>{setSupport(speechSupport());return()=>{try{recognitionRef.current?.abort()}catch{};if(typeof window!=="undefined")window.speechSynthesis?.cancel()}},[]);
  useEffect(()=>{if(listening&&recognitionRef.current){try{recognitionRef.current.abort()}catch{};recognitionRef.current=null;setListening(false);setMessage(t("languageChanged"))}},[language]);
  function listen(){
    if(!support.recognition){setMessage(t("speechUnavailable"));return}
    finalText.current="";
    capturedText.current="";
    dictationBase.current=latestValue.current.trim();
    setMessage(t("listening"));
    try{
      recognitionRef.current=startListening(language,(text,meta)=>{
        capturedText.current=text;
        onChange(`${dictationBase.current?dictationBase.current+" ":""}${text}`.trim());
        if(meta?.final){finalText.current=text;setMessage(t("voiceCaptured"))}
        else if(text)setMessage(text);
      },err=>{setMessage(t(`speechError_${err}`) || t("speechError_unknown"));setListening(false);recognitionRef.current=null},()=>{
        setListening(false);recognitionRef.current=null;
        if(!finalText.current)setMessage(capturedText.current?t("voiceCaptured"):t("listeningEnded"));
      });
      setListening(true);
    }catch(error){recognitionRef.current=null;setMessage(error.message==="speech-unavailable"?t("speechUnavailable"):t("speechError_unknown"));setListening(false)}
  }
  function stop(){try{recognitionRef.current?.stop()}catch{};setListening(false)}
  function readInstructions(){if(!speak(t("speakNaturally"),language))setMessage(t("ttsUnavailable"))}
  return <section className="voice-panel">
    <div className="voice-copy"><span className="eyebrow">{t("voiceFirst")}</span><h3>{t("tellUs")}</h3><p>{t("speakNaturally")}</p></div>
    <button type="button" className={`mic-button ${listening?"recording":""}`} onClick={listening?stop:listen} aria-label={listening?t("stopRecording"):t("startVoice")}>{listening?<Square size={21}/>:<Mic size={24}/>}</button>
    <div className="voice-status" role="status" aria-live="polite">{message|| (support.recognition?t("tapMic"):t("speechUnavailableShort"))}</div>
    <div className="voice-capability">{support.recognition?t("speechInputAvailable"):t("speechInputDepends")} · {support.synthesis?t("speechReadAloudAvailable"):t("speechReadAloudUnavailable")}</div>
    <button type="button" className="text-button" onClick={readInstructions}><Volume2 size={14}/>{t("hearInstructions")}</button>
  </section>;
}
