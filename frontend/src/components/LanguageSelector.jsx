import { useLanguage } from "../i18n.jsx";
export default function LanguageSelector({ compact = false, onChange }) {
  const { language, setLanguage, languages, t } = useLanguage();
  return <div className="language-control">
    <select aria-label={t("chooseLanguage")} className={compact ? "language-select compact" : "language-select"}
      value={language} onChange={e => { setLanguage(e.target.value); onChange?.(e.target.value); }}>
      {languages.map(item => <option key={item.code} value={item.code} disabled={Boolean(item.comingSoon)}>
        {item.native}{item.comingSoon ? ` — ${t("comingSoon")}` : ""}
      </option>)}
    </select>
    {!compact && <small className="language-note">{t("moreLanguages")}</small>}
  </div>;
}
