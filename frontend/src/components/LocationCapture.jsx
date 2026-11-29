import { useState } from "react";
import { MapPin, Crosshair } from "lucide-react";
import { getCurrentLocation } from "../services/geolocation";
import { useLanguage } from "../i18n.jsx";

export default function LocationCapture({ title, value, onChange }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function capture() {
    setLoading(true); setError("");
    try { const coords = await getCurrentLocation(); onChange({ ...value, ...coords, capture_method: "gps" }); }
    catch (e) { setError(t(e.message)); }
    finally { setLoading(false); }
  }
  return <div className="field-block">
    <label>{title || t("problemLocation")}</label>
    <div className="location-row">
      <input value={value?.address || ""} onChange={e => onChange({ ...value, address: e.target.value, capture_method: "manual" })}
        placeholder={t("problemAddress")} />
      <button type="button" className="outline-button" onClick={capture} disabled={loading}><Crosshair size={16}/>{loading ? t("locating") : t("useGps")}</button>
    </div>
    {value?.latitude != null && value?.longitude != null && <p className="helper success"><MapPin size={13}/> {t("gpsCaptured")}: {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)} (±{value.accuracy} m)</p>}
    {error && <p className="helper error">{error}</p>}
    <p className="helper">{t("problemLocationDesc")}</p>
  </div>;
}
