import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileText, Clock, MapPin, Image } from "lucide-react";
import { useLanguage } from "../i18n.jsx";

export default function CitizenDashboard() {
  const { t } = useLanguage();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bharatvani-citizen-history");
      if (saved) setHistory(JSON.parse(saved));
    } catch (e) {
      console.error("Failed to load history", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const statusMap = {
    submitted: t("statusSubmitted"),
    under_review: t("statusUnderReview"),
    assigned: t("statusAssigned"),
    resolved: t("statusResolved")
  };

  const formatDate = (iso) => {
    try { return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }); }
    catch { return iso; }
  };

  return <div className="narrow-page">
    <Link className="back-link" to="/"><ArrowLeft size={15}/> {t("home")}</Link>
    <div className="page-intro">
      <span className="eyebrow">{t("citizenReport")}</span>
      <h1>{t("makeAreaBetter")}</h1>
      <p>{t("reportPrompt")}</p>
    </div>

    <section className="history-section">
      <h2>My Complaint History</h2>
      {loading && <p className="helper">Loading your history...</p>}
      {!loading && history.length === 0 && (
        <div className="empty-history">
          <FileText size={48} />
          <p>No complaints filed yet.</p>
          <Link className="primary-button" to="/complaint">{t("createReport")}</Link>
        </div>
      )}
      {!loading && history.length > 0 && (
        <div className="history-list">
          {history.map((item, idx) => (
            <article key={item.complaint_id} className="history-item">
              <div className="history-header">
                <span className="complaint-id">{item.complaint_id}</span>
                <span className="complaint-date">{formatDate(item.created_at)}</span>
              </div>
              <div className="history-body">
                <p className="history-category">
                  <MapPin size={14} /> {item.category}
                </p>
                <p className="history-description">{item.description}</p>
              </div>
              <div className="history-actions">
                <Link to={`/track?id=${encodeURIComponent(item.complaint_id)}`} className="text-button">
                  <Clock size={14} /> {t("track")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>

    <div className="confirmation-actions">
      <Link className="primary-button" to="/complaint">{t("createReport")}</Link>
    </div>
  </div>;
}