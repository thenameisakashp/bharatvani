import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AdminDashboard from "../components/AdminDashboard";
import { useLanguage } from "../i18n.jsx";
export default function Admin() {
  const { t } = useLanguage();
  return <div className="admin-page"><Link className="back-link" to="/"><ArrowLeft size={15}/> {t("home")}</Link><div className="page-intro"><span className="eyebrow">{t("demoAdmin")}</span><h1>{t("adminTitle")}</h1><p>{t("adminDesc")}</p><div className="notice">{t("adminWarning")}</div></div><AdminDashboard/></div>;
}
