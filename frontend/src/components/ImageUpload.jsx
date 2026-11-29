import { useRef, useState, useEffect } from "react";
import { ImagePlus, X } from "lucide-react";
import { useLanguage } from "../i18n.jsx";

export default function ImageUpload({ onChange }) {
  const { t } = useLanguage();
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  function select(file) {
    setError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError(t("chooseImage"));
    if (file.size > 5 * 1024 * 1024) return setError(t("imageMax"));
    setPreview(URL.createObjectURL(file)); onChange(file);
  }
  function remove() { setPreview(""); onChange(null); if (inputRef.current) inputRef.current.value = ""; }
  return <div className="field-block"><label>{t("photoEvidence")} <span className="optional">{t("optional")}</span></label>
    <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e => select(e.target.files?.[0])}/>
    {!preview ? <button type="button" className="upload-box" onClick={() => inputRef.current?.click()}><ImagePlus size={24}/><b>{t("addPhotoButton")}</b><span>{t("photoHelp")}</span></button>
      : <div className="image-preview"><img src={preview} alt={t("photoEvidence")}/><button type="button" onClick={remove} aria-label={t("removeImage")}><X/></button></div>}
    {error && <p className="helper error">{error}</p>}
  </div>;
}
