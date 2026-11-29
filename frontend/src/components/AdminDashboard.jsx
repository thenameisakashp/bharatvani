import { useEffect, useState } from "react";
import { listComplaints, updateComplaintStatus, getComplaintImage } from "../services/api";
import { RefreshCw, KeyRound } from "lucide-react";
import { useLanguage } from "../i18n.jsx";
export default function AdminDashboard() {
  const { t, language } = useLanguage();
  const [items, setItems] = useState([]); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const [token, setToken] = useState(() => sessionStorage.getItem("bharatvani-admin-token") || "");
  const [images, setImages] = useState({});
  async function load() {
    setBusy(true); setError("");
    try {
      sessionStorage.setItem("bharatvani-admin-token", token.trim());
      const records = await listComplaints();
      setItems(records);
    } catch (e) {
      setError(e.response?.status === 401 ? t("invalidToken") : e.response?.status === 503 ? t("adminDisabled") : t("loadFailed"));
    } finally { setBusy(false); }
  }
  useEffect(() => { if (token) load(); }, []);
  useEffect(() => {
    let active = true;
    async function loadImages() {
      const entries = await Promise.all(items.filter(x => x.image_url).map(async x => {
        try { return [x.id, await getComplaintImage(x.image_url)]; } catch { return [x.id, null]; }
      }));
      if (active) setImages(Object.fromEntries(entries.filter(([,url]) => url)));
    }
    loadImages();
    return () => { active = false; };
  }, [items]);
  useEffect(() => () => Object.values(images).forEach(URL.revokeObjectURL), [images]);
  async function change(id, status) {
    try { await updateComplaintStatus(id, status); await load(); }
    catch { setError(t("adminUpdateFailed")); }
  }
  return <section className="admin-panel">
    <div className="admin-auth-row"><label htmlFor="admin-token"><KeyRound size={15}/> {t("adminToken")}</label><div><input id="admin-token" type="password" value={token} onChange={e => setToken(e.target.value)} placeholder="BHARATVANI_ADMIN_TOKEN"/><button className="outline-button" onClick={load} disabled={busy}>{busy ? t("refreshing") : t("unlockRefresh")}</button></div></div>
    <div className="section-heading"><div><span className="eyebrow">{t("operations")}</span><h2>{t("management")}</h2></div><button className="outline-button" onClick={load}><RefreshCw size={15}/>{busy ? t("refreshing") : t("refresh")}</button></div>
    {error && <p className="helper error">{error}</p>}
    {!items.length && !error && <p className="empty-state">{t("noComplaints")}</p>}
    <div className="admin-list">{items.map(item => <article className="admin-item" key={item.id}><div className="admin-item-main"><b>{item.complaint_id} · {item.category}</b><p>{item.description}</p><small>{item.problem_address || t("locationNotSpecified")} · {new Date(item.created_at).toLocaleString(language)}</small>{images[item.id] && <a href={images[item.id]} target="_blank" rel="noreferrer">{t("viewEvidence")}</a>}</div><select value={item.status} onChange={e => change(item.id, e.target.value)}><option value="Submitted">{t("statusSubmitted")}</option><option value="Under Review">{t("statusUnderReview")}</option><option value="Assigned">{t("statusAssigned")}</option><option value="Resolved">{t("statusResolved")}</option></select></article>)}</div>
  </section>;
}
