import { Routes, Route, NavLink, Link } from "react-router-dom";
import { AudioLines, ShieldCheck, Menu, X } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import LanguageSelector from "./components/LanguageSelector.jsx";
import { useLanguage } from "./i18n.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const RegisterComplaint = lazy(() => import("./pages/RegisterComplaint.jsx"));
const TrackComplaint = lazy(() => import("./pages/TrackComplaint.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));
const CitizenDashboard = lazy(() => import("./pages/CitizenDashboard.jsx"));

export default function App() {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = [
    {to:"/",label:t("home")},
    {to:"/complaint",label:t("report")},
    {to:"/track",label:t("trackComplaint")},
    {to:"/dashboard",label:"Dashboard"},
    {to:"/admin",label:t("admin")}
  ];
  return <div className="app-shell">
    <header className="site-header">
      <Link className="brand" to="/" onClick={()=>setMenuOpen(false)}>
        <span className="brand-symbol"><AudioLines size={23}/></span>
        <span className="brand-word">Bharat<span>Vani</span><small>{t("brandTagline")}</small></span>
      </Link>
      <button className="mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen?<X/>:<Menu/>}</button>
      <nav className={menuOpen?"main-nav open":"main-nav"}>
        {nav.map(item=><NavLink key={item.to} to={item.to} end={item.to==="/"} onClick={()=>setMenuOpen(false)}>{item.label}</NavLink>)}
      </nav>
      <div className="header-tools"><LanguageSelector compact/><Link className="header-login" to="/login">{t("signIn")}</Link></div>
    </header>
    <main className="main-content"><Suspense fallback={<div className="route-loading" role="status">{t("servicesChecking")}</div>}><Routes>
      <Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/>
      <Route path="/complaint" element={<RegisterComplaint/>}/><Route path="/track" element={<TrackComplaint/>}/>
      <Route path="/dashboard" element={<CitizenDashboard/>}/>
      <Route path="/admin" element={<Admin/>}/><Route path="*" element={<Home/>}/>
    </Routes></Suspense></main>
    <footer className="site-footer"><span>© 2026 BharatVani</span><span><ShieldCheck size={14}/>{t("footer")}</span><span className="footer-note">{t("footerNote")}</span></footer>
  </div>;
}