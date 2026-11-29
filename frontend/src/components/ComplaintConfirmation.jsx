import { CheckCircle2, Copy } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n.jsx";
export default function ComplaintConfirmation({ complaint, onReset }) {
  const { t } = useLanguage();
  if (!complaint) return null;
  return <div className="confirmation-card">
    <CheckCircle2 size={42}/><h2>{t("complaintRegistered")}</h2><p>{t("reportSaved")}</p>
    <div className="complaint-number"><span>{t("yourId")}</span><strong>{complaint.complaint_id}</strong><button onClick={() => navigator.clipboard?.writeText(complaint.complaint_id)}><Copy size={15}/> {t("copy")}</button></div>
    <p className="helper">{t("internalRecord")}</p>
    <div className="confirmation-actions">
      <Link className="primary-button" to={`/track?id=${encodeURIComponent(complaint.complaint_id)}`}>{t("track")}</Link>
      <button className="outline-button" onClick={onReset}>{t("reportAnother")}</button>
    </div>
  </div>;
}
