import { useEffect } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n.jsx";

export default function ComplaintConfirmation({ complaint, onReset }) {
  const { t } = useLanguage();

  useEffect(() => {
    if (complaint && complaint.complaint_id) {
      try {
        const history = JSON.parse(localStorage.getItem("bharatvani-citizen-history") || "[]");
        const exists = history.some(item => item.complaint_id === complaint.complaint_id);
        if (!exists) {
          history.unshift({
            complaint_id: complaint.complaint_id,
            category: complaint.category,
            description: complaint.description,
            created_at: complaint.created_at || new Date().toISOString()
          });
          localStorage.setItem("bharatvani-citizen-history", JSON.stringify(history.slice(0, 50)));
        }
      } catch (e) {
        console.error("Failed to save to local history", e);
      }
    }
  }, [complaint]);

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
