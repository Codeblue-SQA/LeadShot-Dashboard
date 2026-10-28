export function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (diff < 1) return "just now";
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ${diff % 60}m ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}
export function formatAirtableDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return value; 
  }
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12 || 12;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year} ${hours}:${minutes}${ampm}`;
}

export function formatTime(iso) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

export const PROJECTS = [
  { id: "signmakerz", name: "Signmakerz.com", folder: "Signmakerz.com", url: "https://www.signmakerz.com/pages/signmakerz-info" },
  { id: "signs_inc", name: "Signs Inc", folder: "Signs_inc", url: "https://signs.inc/pages/signage" },
  { id: "signize", name: "Signize.us", folder: "Signize.us", url: "https://signize.us/pages/custom-business-sign" },
  { id: "signage_inc", name: "Signage.inc", folder: "Signage.inc", url: "https://signage.inc/pages/get-a-quote" },
  { id: "quicksignage", name: "QuickSignage.com", folder: "QuickSignage.com", url: "https://quicksignage.com/pages/quicksignage-info" },
];

export const TABS = [
  { key: "auto", label: "10-Min Screenshots", desc: "Full page captured automatically on a 15-minute cycle" },
  { key: "formfilling", label: "Form Filling", desc: "Form filled with test data before clicking submit" },
  { key: "after", label: "After Submission", desc: "Thank-you / success page after the form submits" },
  { key: "prospect", label: "Prospect Mapping", desc: "Form data verified field-by-field against the Airtable record" },
  { key: "pipeline", label: "Lead Pipeline", desc: "Full-funnel status: submitted, qualified, duplicate-checked" },
  { key: "aicall", label: "AI Call Check", desc: "Verifies the AI call fires on a new lead and writes call data back" },
  { key: "duplicate", label: "Lead Submission", desc: "Fill and submit the form below by hand. If the frame stays blank, the site blocks embedding: use Open in new tab " },
  { key: "journey", label: "Journey Tracking", desc: "Shows the lead's journey stage and payment link visits for a given email" },
  { key: "spam", label: "Spam Check", desc: "Shows the isSpam flag recorded for a given email" },
  { key: "paymentlink", label: "Payment Link Check", desc: "Shows whether the payment link is set and mockup images are captured for a given email" },
];
