import { useState } from "react";
import { Link } from "react-router-dom";
import { getCurrentLocation } from "../services/geolocation";
import { useLanguage } from "../i18n.jsx";
export default function Login() {
  const { t } = useLanguage();
  const [email, setEmail] = useState(""); const [notice, setNotice] = useState("");
  async function submit(e) { e.preventDefault(); setNotice(t("demoLoginNotice")); }
  async function capture() { try { await getCurrentLocation(); setNotice(t("locationGranted")); } catch (e) { setNotice(t(e.message)); } }
  return <div className="narrow-page"><div className="form-card"><span className="eyebrow">{t("welcome")}</span><h1>{t("signInTitle")}</h1><p>{t("signInDesc")}</p><form onSubmit={submit}><label>{t("email")}</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required/><label>{t("password")}</label><input type="password" placeholder={t("password")} required/><button className="primary-button full">{t("continue")}</button></form><button className="outline-button full" type="button" onClick={capture}>{t("allowLocation")}</button>{notice && <p className="helper">{notice}</p>}<p className="helper">{t("authDemo")} <Link to="/complaint">{t("reportWithoutSignIn")}</Link>.</p></div></div>;
}
