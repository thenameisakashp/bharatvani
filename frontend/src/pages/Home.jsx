import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowUpRight, AudioLines, MapPin, Camera, Languages, ClipboardCheck, ShieldCheck, Waves, Lightbulb, Route, Trash2, Droplets, Sparkles, Activity } from "lucide-react";
import { healthCheck } from "../services/api";
import { useLanguage } from "../i18n.jsx";

export default function Home() {
  const { t, language } = useLanguage();
  const [apiState,setApiState]=useState("servicesChecking");
  useEffect(()=>{let active=true;healthCheck().then(()=>active&&setApiState("servicesOnline")).catch(()=>active&&setApiState("backendUnavailable"));return()=>{active=false}},[]);
  const issues=[
    {icon:Trash2,title:t("garbage"),desc:t("garbageDesc"),tone:"mint"},
    {icon:Route,title:t("road"),desc:t("roadDesc"),tone:"peach"},
    {icon:Droplets,title:t("water"),desc:t("waterDesc"),tone:"blue"},
    {icon:Waves,title:t("drainage"),desc:t("drainageDesc"),tone:"lavender"},
    {icon:Lightbulb,title:t("lights"),desc:t("lightsDesc"),tone:"yellow"},
    {icon:Sparkles,title:t("cleanliness"),desc:t("cleanlinessDesc"),tone:"mint"}
  ];
  return <div className="home-page">
    <section className="hero-panel">
      <div className="hero-copy">
        <div className="eyebrow-pill"><span className="pulse-dot"/> {t("heroBadge")}</div>
        <h1>{t("heroTitle")} <span>{t("heroTitleAccent")}</span></h1>
        <p className="hero-description">{t("heroText")}</p>
        <div className="hero-ctas">
          <Link className="cta-primary" to="/complaint"><AudioLines size={19}/>{t("reportVoice")}<ArrowUpRight size={18}/></Link>
          <Link className="cta-secondary" to="/track">{t("trackAction")}<ArrowUpRight size={17}/></Link>
        </div>
        <div className="service-indicator"><span className={apiState==="servicesOnline"?"pulse-dot":"service-dot"}/>{t(apiState)}</div>
        <div className="hero-proof"><div className="proof-avatars"><i>ಕ</i><i>हि</i><i>த</i></div><span>{t("speakLanguage")} · ಕನ್ನಡ · हिन्दी · தமிழ் · తెలుగు</span></div>
      </div>
      <div className="hero-visual" aria-label="Voice-first complaint reporting illustration">
        <div className="visual-orbit orbit-a"/><div className="visual-orbit orbit-b"/>
        <div className="voice-card">
          <div className="voice-card-top"><span className="voice-live"><i/> {t("liveAssistant")}</span><span className="voice-card-dots">•••</span></div>
          <div className="voice-orb"><div className="voice-orb-inner"><AudioLines size={42}/></div><span className="orb-ring ring-one"/><span className="orb-ring ring-two"/></div>
          <h3>{t("imListening")}</h3><p>{t("speakNaturally")}</p>
          <div className="waveform">{Array.from({length:27},(_,i)=><i key={i} style={{"--bar":`${9+Math.abs(Math.sin(i*.72))*27}px`}}/>)}</div>
          <div className="voice-card-foot"><span><Languages size={14}/>{language.split("-")[0].toUpperCase()}</span><span><ShieldCheck size={14}/> {t("privateChoice")}</span></div>
        </div>
        <div className="float-chip chip-map"><MapPin size={16}/><span><b>{t("pinpoint")}</b><small>{t("gpsMap")}</small></span></div>
        <div className="float-chip chip-photo"><Camera size={16}/><span><b>{t("addPhoto")}</b><small>{t("optionalSecure")}</small></span></div>
      </div>
    </section>

    <section className="quick-stats" aria-label="Platform features">
      <div><span className="stat-icon"><Languages/></span><span><b>5</b><small>{t("multilingual")}</small></span></div>
      <div><span className="stat-icon"><MapPin/></span><span><b>{t("gpsMapShort")}</b><small>{t("pinpoint")}</small></span></div>
      <div><span className="stat-icon"><ClipboardCheck/></span><span><b>{t("allDay")}</b><small>{t("trackProgress")}</small></span></div>
      <div><span className="stat-icon"><ShieldCheck/></span><span><b>{t("optional")}</b><small>{t("optionalSecure")}</small></span></div>
    </section>

    <section className="issues-section">
      <div className="section-topline"><div><span className="section-kicker">{t("whatReport")}</span><h2>{t("betterNeighbourhood")}</h2><p>{t("issuePrompt")}</p></div><Link className="section-link" to="/complaint">{t("createReport")}<ArrowUpRight size={17}/></Link></div>
      <div className="issue-grid">{issues.map(({icon:Icon,title,desc,tone},i)=><Link to="/complaint" className="issue-tile" key={i}><span className={`issue-icon ${tone}`}><Icon size={22}/></span><span className="issue-text"><b>{title}</b><small>{desc}</small></span><ArrowUpRight className="tile-arrow" size={17}/></Link>)}</div>
    </section>

    <section className="how-panel"><div className="how-heading"><span className="section-kicker">{t("simpleDesign")}</span><h2>{t("voiceStreet")}</h2></div><div className="steps-row"><div><span>01</span><b>{t("step1Title")}</b><p>{t("step1Text")}</p></div><div><span>02</span><b>{t("step2Title")}</b><p>{t("step2Text")}</p></div><div><span>03</span><b>{t("step3Title")}</b><p>{t("step3Text")}</p></div></div></section>
    <section className="transparency-note"><ShieldCheck size={21}/><p><b>{t("prototypeTransparency")}</b> {t("disclaimer")}</p><span className="demo-tag"><Activity size={13}/> {t("demoLabel")}</span></section>
  </div>;
}
