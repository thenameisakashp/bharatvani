import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ComplaintTracking from "../components/ComplaintTracking";
import { useLanguage } from "../i18n.jsx";
export default function TrackComplaint() {
  const { t } = useLanguage();
  return <div className="narrow-page"><Link className="back-link" to="/"><ArrowLeft size={15}/> {t("home")}</Link><div className="page-intro"><span className="eyebrow">{t("statusCheck")}</span><h1>{t("trackTitle")}</h1><p>{t("trackDesc")}</p></div><ComplaintTracking/><p className="helper">{t("internalStatus")}</p></div>;
}
