import { timeAgo, formatTime } from "../utils.js";

export default function ScreenshotGrid({ images, loading, onSelect }) {
  if (loading) {
    return (
      <div className="state-center">
        <div className="spinner" />
        <p className="muted">Loading screenshots…</p>
      </div>
    );
  }
  if (!images.length) {
    return (
      <div className="state-empty">
        No screenshots yet — click ▶ Run to capture one.
      </div>
    );
  }
  return (
    <div className="shot-grid">
      {images.map((img, i) => (
        <div key={img.public_id} className="shot-card" onClick={() => onSelect(img)}>
          <div className="shot-imgwrap">
            <img src={img.url} alt="screenshot" />
            {i === 0 && <span className="latest-badge">Latest</span>}
          </div>
          <div className="shot-body">
            <span className="shot-ago">{timeAgo(img.created_at)}</span>
            <span className="shot-ts">{formatTime(img.created_at)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
