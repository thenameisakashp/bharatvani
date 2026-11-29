import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import LanguageSelector from "../components/LanguageSelector";
import VoiceAssistant from "../components/VoiceAssistant";
import LocationCapture from "../components/LocationCapture";
import MapSelector from "../components/MapSelector";
import ImageUpload from "../components/ImageUpload";
import ComplaintConfirmation from "../components/ComplaintConfirmation";
import { registerComplaint } from "../services/api";
import { getCurrentLocation } from "../services/geolocation";
import { useLanguage } from "../i18n.jsx";

const categoryKeys = ["categoryGarbage","categoryRoad","categoryDrain","categoryLight","categoryWater","categorySanitation","categoryOther"];
export default function RegisterComplaint() {
  const { language, t } = useLanguage();
  const [description, setDescription] = useState("");
  const [categoryKey, setCategoryKey] = useState(categoryKeys[0]);
  const [problemLocation, setProblemLocation] = useState({});
  const [loginLocation, setLoginLocation] = useState({});
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  async function captureCitizenLocation() {
    try { setLoginLocation(await getCurrentLocation()); setError(""); }
    catch (e) { setError(e.message); }
  }
  async function submit(e) {
    e.preventDefault(); setError("");
    if (description.trim().length < 8) return setError(t("descriptionMin"));
    setBusy(true);
    try {
      const payload = new FormData();
      payload.append("description", description);
      payload.append("category", t(categoryKey));
      payload.append("language", language);
      payload.append("problem_address", problemLocation.address || "");
      payload.append("problem_latitude", problemLocation.latitude ?? "");
      payload.append("problem_longitude", problemLocation.longitude ?? "");
      payload.append("problem_accuracy", problemLocation.accuracy ?? "");
      payload.append("capture_method", problemLocation.capture_method || "manual");
      payload.append("citizen_latitude", loginLocation.latitude ?? "");
      payload.append("citizen_longitude", loginLocation.longitude ?? "");
      payload.append("citizen_accuracy", loginLocation.accuracy ?? "");
      if (photo) payload.append("image", photo);
      setResult(await registerComplaint(payload));
    } catch (e) { setError(e.response?.data?.detail || t("submitFailed")); }
    finally { setBusy(false); }
  }
  if (result) return <div className="narrow-page"><ComplaintConfirmation complaint={result} onReset={() => { setResult(null); setDescription(""); setPhoto(null); setProblemLocation({}); }}/></div>;
  return <div className="register-page"><div className="page-intro"><button className="back-button" onClick={() => navigate(-1)}><ArrowLeft size={16}/> {t("back")}</button><span className="eyebrow">{t("citizenReport")}</span><h1>{t("makeAreaBetter")}</h1><p>{t("reportPrompt")}</p></div>
    <form className="complaint-form" onSubmit={submit}>
      <div className="form-section"><div className="step-heading"><span>01</span><div><h2>{t("languageDescription")}</h2><p>{t("chooseLanguage")}</p></div></div><LanguageSelector/><VoiceAssistant value={description} onChange={setDescription} language={language}/><div className="field-block"><label htmlFor="description">{t("complaintDescription")}</label><textarea id="description" rows="4" value={description} onChange={e => setDescription(e.target.value)} placeholder={t("descriptionPlaceholder")} required/></div><div className="field-block"><label htmlFor="category">{t("issueCategory")}</label><select id="category" value={categoryKey} onChange={e => setCategoryKey(e.target.value)}>{categoryKeys.map(key => <option key={key} value={key}>{t(key)}</option>)}</select></div></div>
      <div className="form-section"><div className="step-heading"><span>02</span><div><h2>{t("problemLocation")}</h2><p>{t("problemLocationDesc")}</p></div></div><LocationCapture value={problemLocation} onChange={setProblemLocation}/><MapSelector value={problemLocation} onChange={setProblemLocation}/></div>
      <div className="form-section"><div className="step-heading"><span>03</span><div><h2>{t("evidenceLocation")}</h2><p>{t("evidenceDesc")}</p></div></div><ImageUpload onChange={setPhoto}/><div className="location-consent"><div><b>{t("shareCurrentLocation")}</b><p>{t("locationReference")}</p></div><button type="button" className="outline-button" onClick={captureCitizenLocation}>{t("allowLocation")}</button></div>{loginLocation.latitude && <p className="helper success">{t("currentLocationCaptured")} (±{loginLocation.accuracy} m).</p>}</div>
      {error && <p className="error-banner">{error}</p>}
      <div className="submit-row"><p>{t("confirmAccurate")}</p><button className="primary-button large" disabled={busy}><Send size={17}/>{busy ? t("submitting") : t("submit")}<ArrowRight size={17}/></button></div>
    </form>
  </div>;
}
