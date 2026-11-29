import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import { useLanguage } from "../i18n.jsx";

function ClickMarker({ position, onPick }) {
  useMapEvents({ click(e) { onPick({ latitude: e.latlng.lat, longitude: e.latlng.lng, capture_method: "map" }); } });
  return position ? <Marker position={position}/> : null;
}
export default function MapSelector({ value, onChange }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const hasCoordinates = value?.latitude != null && value?.longitude != null;
  const center = hasCoordinates ? [value.latitude, value.longitude] : [12.9716, 77.5946];
  const position = hasCoordinates ? [value.latitude, value.longitude] : null;
  return <div className="map-picker">
    <button type="button" className="text-button" onClick={() => setOpen(!open)}>{open ? t("hideMap") : t("chooseMap")}</button>
    {open && <><p className="helper">{t("mapHelp")}</p>
      <MapContainer center={center} zoom={13} scrollWheelZoom style={{ height: 260, width: "100%", borderRadius: 14 }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        <ClickMarker position={position} onPick={onChange}/>
      </MapContainer></>}
  </div>;
}
