import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Clock3, MapPin } from "lucide-react";
import { trackComplaint } from "../services/api";
import { useLanguage } from "../i18n.jsx";
export default function ComplaintTracking() {
  const { t, language } = useLanguage();
  const [searchParams] = useSearchParams();
  const [id, setId] = useState(() => searchParams.get("id") || ""); const [item, setItem] = useState(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function search(e) { e.preventDefault(); setBusy(true); setError(""); setItem(null); try { setItem(await trackComplaint(id.trim())); } catch { setError(t("notFound")); } finally { setBusy(false); } }
  const statusLabel = { "Submitted": t("statusSubmitted"), "Under Review": t("statusUnderReview"), "Assigned": t("statusAssigned"), "Resolved": t("statusResolved") };
  return <div className="tracking-wrap"><form className="track-form" onSubmit={search}><label htmlFor="complaint-id">{t("complaintId")}</label><div><input id="complaint-id" value={id} onChange={e => setId(e.target.value)} placeholder={t("complaintIdPlaceholder")} required/><button className="primary-button" disabled={busy}><Search size={17}/>{busy ? t("checking") : t("track")}</button></div></form>
    {error && <p className="helper error">{error}</p>}
    {item && <article className="track-result"><div className="result-head"><div><span className="eyebrow">{t("complaintLabel")} {item.complaint_id}</span><h3>{item.category}</h3></div><span className={`status-pill ${item.status.toLowerCase().replaceAll(" ","-")}`}>{statusLabel[item.status] || item.status}</span></div><p>{item.description}</p><p className="helper"><MapPin size={14}/> {item.problem_address || t("locationNotSpecified")}</p><p className="helper"><Clock3 size={14}/> {t("submittedAt")} {new Date(item.created_at).toLocaleString(language)}</p></article>}
  </div>;
}
