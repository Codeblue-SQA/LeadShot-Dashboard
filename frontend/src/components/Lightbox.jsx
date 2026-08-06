import { useEffect } from "react";
import { formatTime } from "../utils.js";

export default function Lightbox({ img, onClose }) {
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  if (!img) return null;
  return (
    <div className="lb-overlay" onClick={onClose}>
      <button className="lb-close" onClick={onClose} aria-label="Close">×</button>
      <div className="lb-inner" onClick={(e) => e.stopPropagation()}>
        <img src={img.url} alt="screenshot" />
        <p className="lb-caption">{formatTime(img.created_at)}</p>
      </div>
    </div>
  );
}
