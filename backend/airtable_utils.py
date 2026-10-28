import os
import time
import requests
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

AIRTABLE_API_KEY = os.getenv("AIRTABLE_API_KEY")


def _headers():
    return {"Authorization": f"Bearer {AIRTABLE_API_KEY}"}


def find_airtable_record(base_id, table_name, field_name, field_value, max_wait=15, extra_filter=None):
    url = f"https://api.airtable.com/v0/{base_id}/{table_name}"
    base_formula = f"LOWER({{{field_name}}}) = LOWER('{field_value}')"
    formula = f"AND({base_formula}, {extra_filter})" if extra_filter else base_formula
    params = {"filterByFormula": formula}

    waited = 0
    while waited <= max_wait:
        res = requests.get(url, headers=_headers(), params=params, timeout=15)
        data = res.json()
        if "error" in data:
            print(f"  AIRTABLE ERROR [{base_id}/{table_name}]: {data['error']}")
            return None
        records = data.get("records", [])
        if records:
            records.sort(key=lambda r: r["createdTime"], reverse=True)
            return records[0]
        if waited >= max_wait:
            break
        time.sleep(2)
        waited += 2
    return None

def find_all_airtable_records(base_id, table_name, field_name, field_value):
    url = f"https://api.airtable.com/v0/{base_id}/{table_name}"
    formula = f"LOWER({{{field_name}}}) = LOWER('{field_value}')"
    params = {"filterByFormula": formula}

    res = requests.get(url, headers=_headers(), params=params, timeout=15)
    data = res.json()
    if "error" in data:
        print(f"  AIRTABLE ERROR [{base_id}/{table_name}]: {data['error']}")
        return []
    records = data.get("records", [])
    records.sort(key=lambda r: r["createdTime"], reverse=True)
    return records

def find_latest_record_by_domain(base_id, table_name, url_field, domain, max_wait=15):
    """
    Returns the most recently created record whose url_field contains `domain`,
    regardless of email. Use this for prospect checks where multiple projects
    share one Airtable base and the same test email would otherwise collide.
    """
    url = f"https://api.airtable.com/v0/{base_id}/{table_name}"
    formula = f"FIND('{domain}', LOWER({{{url_field}}})) > 0"
    params = {
        "filterByFormula": formula,
        "sort[0][field]": "Created_at_Auto_AT",
        "sort[0][direction]": "desc",
        "maxRecords": 1,
    }

    waited = 0
    while waited <= max_wait:
        res = requests.get(url, headers=_headers(), params=params, timeout=15)
        data = res.json()
        if "error" in data:
            print(f"  AIRTABLE ERROR [{base_id}/{table_name}]: {data['error']}")
            return None
        records = data.get("records", [])
        if records:
            return records[0]
        if waited >= max_wait:
            break
        time.sleep(2)
        waited += 2
    return None


def check_prospect_mapping(base_id, table_name, email_field, test_data, field_map, extra_filter=None):
    """Compares the data we submitted through the form to what actually landed in Airtable."""
    record = find_airtable_record(base_id, table_name, email_field,  test_data["email"], extra_filter=extra_filter)
    if not record:
        return {"status": "fail", "reason": "record_not_found"}

    at_fields = record["fields"]
    all_fields = {}
    mismatches = {}
    for local_key, at_key in field_map.items():
        expected = str(test_data.get(local_key, "")).strip()
        actual = str(at_fields.get(at_key, "")).strip()
        matched = (expected == actual) if expected else True  # skip fields not filled
        all_fields[local_key] = {"expected": expected, "actual": actual, "matched": matched}
        if expected and not matched:
            mismatches[local_key] = {"expected": expected, "actual": actual}

    return {
        "status": "pass" if not mismatches else "fail",
        "fields": all_fields,
        "mismatches": mismatches,
        "record_id": record["id"],
    }


def get_lead_pipeline_status(base_id, leads_table, email, other_projects=None):
    """
    Builds a full-funnel status for a single test email, mirroring how a real
    e-commerce/lead-gen ops team would check a lead:

      1. submitted   - does a record exist in the Leads table at all?
      2. qualified   - has the AI call written back a summary/transcript?
      3. duplicate   - does this email already exist more than once, here or
                       in any of the other connected project bases?

    `other_projects` is an optional list of {id, name, base_id, table} used
    to cross-check duplicates across every sibling site.
    """
    record = find_airtable_record(base_id, leads_table, "Email", email, max_wait=3)
    stage = {
        "submitted": {"done": False, "detail": "No matching lead in Airtable yet."},
        "qualified": {"done": False, "detail": "Waiting on AI call data."},
        "duplicate_checked": {"done": False, "detail": "", "found_elsewhere": []},
    }

    if not record:
        return {"email": email, "record": None, "stages": stage}

    fields = record["fields"]
    stage["submitted"] = {"done": True, "detail": f"Lead created {record.get('createdTime', '')}"}

    if fields.get("Call Summary") or fields.get("Call Transcript"):
        stage["qualified"] = {
            "done": True,
            "detail": fields.get("Qualification", "Call completed"),
        }

    matches_here = find_all_airtable_records(base_id, leads_table, "Email", email)
    found_elsewhere = []
    for proj in (other_projects or []):
        if proj.get("base_id") == base_id:
            continue
        try:
            recs = find_all_airtable_records(proj["base_id"], proj["table"], "Email", email)
            if recs:
                found_elsewhere.append({"project": proj["name"], "count": len(recs)})
        except Exception:
            continue

    stage["duplicate_checked"] = {
        "done": True,
        "count_in_this_base": len(matches_here),
        "found_elsewhere": found_elsewhere,
        "detail": "Flagged as duplicate" if (len(matches_here) > 1 or found_elsewhere) else "No duplicates found",
    }

    return {"email": email, "record": {"id": record["id"], "fields": fields}, "stages": stage}



from datetime import datetime
from zoneinfo import ZoneInfo

PKT = ZoneInfo("Asia/Karachi")

def find_records_created_today(base_id, table_name, created_field="Created_at_Auto_AT", max_records=200):
    """
    Filters on Airtable's own CREATED_TIME() metadata (always present, on
    every row) rather than the custom Created_at_Auto_AT formula field —
    formula fields can silently evaluate blank for a subset of rows (e.g.
    rows created via a different automation path), which was causing
    IS_SAME() to skip them entirely. SET_TIMEZONE() ensures the "day"
    boundary is evaluated in PKT, matching what the Airtable UI shows,
    regardless of the base's own timezone configuration.
    """
    url = f"https://api.airtable.com/v0/{base_id}/{table_name}"
    today_pkt = datetime.now(PKT).strftime("%Y-%m-%d")

    formula = (
        "IS_SAME("
        "SET_TIMEZONE(CREATED_TIME(), 'Asia/Karachi'), "
        f"SET_TIMEZONE(DATETIME_PARSE('{today_pkt}', 'YYYY-MM-DD'), 'Asia/Karachi'), "
        "'day')"
    )

    params = {
        "filterByFormula": formula,
        "sort[0][field]": created_field,
        "sort[0][direction]": "desc",
        "pageSize": 100,
    }

    all_records = []
    offset = None
    while True:
        if offset:
            params["offset"] = offset
        res = requests.get(url, headers=_headers(), params=params, timeout=15)
        data = res.json()
        if "error" in data:
            print(f"  AIRTABLE ERROR [{base_id}/{table_name}]: {data['error']}")
            break
        batch = data.get("records", [])
        all_records.extend(batch)
        offset = data.get("offset")
        if not offset or len(all_records) >= max_records:
            break
        if "error" in data:
         print(f"  AIRTABLE ERROR [{base_id}/{table_name}]: {data['error']}")
         break

    return all_records




def _parse_bool_field(value):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        v = value.strip().lower()
        if v in ("true", "yes", "1"):
            return True
        if v in ("false", "no", "0", ""):
            return False
    return None


PIPELINE_FIELD_CANDIDATES = {
   "record_source": ["Record Source"],
    "image_field": ["Image"],
    "mockup_attachment": ["Mockup"],
    "business_website": ["Business Website", "Website Address", "Website"],
    "page_url": ["Lead Page URL", "Page URL"],
    "spam_reason": ["Spam Reason", "Spam Detail"],
    "sanitized_link": ["sanitized_link", "Sanitized Link"],
    "quote_value": ["Avg. Quote Value", "quote_value", "Quote Value"],
    "revised_quote_value": ["Revised Avg. Quote Value", "revised_quote_value"],
    "currency": ["currency", "Currency"],
    "products": ["products", "Products"],
    "journey": ["Journey"],
    "payment_visits": ["Payment Link Visits", "Payment link visit", "Payment Link Visit"],
}
def _normalize_url(url):
    """Airtable link fields sometimes store the URL without a protocol
    (e.g. 'signmakerz.com/...'), which browsers then treat as a relative
    path off the current page instead of an absolute link. Prefix https://
    when it's missing."""
    if not url:
        return url
    url = url.strip()
    if url and not url.lower().startswith(("http://", "https://")):
        return f"https://{url}"
    return url


def build_lead_pipeline(base_id, leads_table, email, other_projects=None):
    record = find_airtable_record(base_id, leads_table, "Email", email, max_wait=3)

    stages = {
        "submitted":        {"label": "Submitted",        "done": False, "flagged": False, "detail": "No matching lead in Airtable yet.", "fields": []},
        "duplicate_check":  {"label": "Duplicate Check",   "done": False, "flagged": False, "detail": "Pending", "fields": [], "found_elsewhere": []},
        "image_website":    {"label": "Image / Website",   "done": False, "flagged": False, "detail": "Pending", "fields": []},
        "spam_check":       {"label": "Spam Check",        "done": False, "flagged": False, "detail": "Pending", "fields": []},
        "ai_call_check":    {"label": "AI Call Check",     "done": False, "flagged": False, "detail": "Pending", "fields": []},
        "payment_link":     {"label": "Payment Link",      "done": False, "flagged": False, "detail": "Pending", "fields": []},
        "journey":          {"label": "Journey",           "done": False, "flagged": False, "detail": "Pending", "fields": []},
    }
    order = ["submitted", "duplicate_check", "image_website", "spam_check", "ai_call_check", "payment_link", "journey"]

    if not record:
        return {"email": email, "record_id": None, "stages": stages, "order": order}

    fields = record["fields"]


    # 1. Submitted
    page_url = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["page_url"], "")
    stages["submitted"]["done"] = True
    stages["submitted"]["detail"] = f"Lead created {record.get('createdTime', '')}"
    stages["submitted"]["fields"] = [
        {"label": "Name", "value": fields.get("Name", "—")},
        {"label": "Email", "value": fields.get("Email", "—")},
        {"label": "Phone", "value": fields.get("Phone", "—")},
        {"label": "Record Source", "value": get_first_field(fields, PIPELINE_FIELD_CANDIDATES["record_source"], "—")},
        {"label": "Page URL", "value": page_url or "—", "type": "link"},
    ]

    # 2. Duplicate Check — now includes the real "Duplication Status" field
    matches_here = find_all_airtable_records(base_id, leads_table, "Email", email)
    found_elsewhere = []
    for proj in (other_projects or []):
        if proj.get("base_id") == base_id:
            continue
        try:
            recs = find_all_airtable_records(proj["base_id"], proj["table"], "Email", email)
            if recs:
                found_elsewhere.append({"project": proj["name"], "count": len(recs)})
        except Exception:
            continue

    dup_status_raw = fields.get("Duplication Status", [])
    if isinstance(dup_status_raw, list):
        dup_status_display = ", ".join(str(x) for x in dup_status_raw) if dup_status_raw else "—"
    else:
        dup_status_display = str(dup_status_raw) if dup_status_raw else "—"

    is_dup = len(matches_here) > 1 or bool(found_elsewhere)
    stages["duplicate_check"]["done"] = True
    stages["duplicate_check"]["flagged"] = is_dup
    stages["duplicate_check"]["detail"] = "Flagged as duplicate" if is_dup else "No duplicates found"
    stages["duplicate_check"]["found_elsewhere"] = found_elsewhere
    stages["duplicate_check"]["fields"] = [
        {"label": "Duplication Status", "value": dup_status_display},
        {"label": "Count in this base", "value": len(matches_here)},
        {"label": "Found elsewhere", "value": ", ".join(f"{d['project']} ({d['count']})" for d in found_elsewhere) or "—"},
    ]

    page_url = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["page_url"], "")
     
   # 3. Image / Website
    business_website = _normalize_url(get_first_field(fields, PIPELINE_FIELD_CANDIDATES["business_website"], ""))

    image_raw = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["image_field"], "")
    image_urls = []
    if isinstance(image_raw, list) and image_raw:
        image_urls = [item.get("url") for item in image_raw if isinstance(item, dict) and item.get("url")]
    elif isinstance(image_raw, str) and image_raw:
        image_urls = [_normalize_url(u.strip()) for u in image_raw.split(",") if u.strip()]

    stages["image_website"]["done"] = bool(image_urls or business_website)
    stages["image_website"]["detail"] = f"{len(image_urls)} image(s) captured" if image_urls else "Not yet captured"
    stages["image_website"]["fields"] = [
        {"label": "Business Website", "value": business_website or "—", "type": "link"},
        {"label": "Images", "value": image_urls, "type": "link_list"},
    ]

    # 4. Spam Check — fixed: parse "true"/"false" strings, not just Python bools
    is_spam_raw = fields.get("isSpam", fields.get("Is Spam", None))
    is_spam = _parse_bool_field(is_spam_raw)
    spam_reason = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["spam_reason"], "")
    if is_spam is None:
        stages["spam_check"]["detail"] = "Not yet checked"
    else:
        stages["spam_check"]["done"] = True
        stages["spam_check"]["flagged"] = is_spam
        stages["spam_check"]["detail"] = "Flagged as spam" if is_spam else "Not spam"
    stages["spam_check"]["fields"] = [
        {"label": "isSpam", "value": "Yes" if is_spam else ("No" if is_spam is False else "—")},
        {"label": "Spam Reason", "value": spam_reason or "—"},
    ]

    # 5. AI Call Check — fixed: real field is "Transcript", not "Call Transcript"
    qualification = fields.get("Qualification", "")
    transcript = fields.get("Transcript", "")
    call_trigger = fields.get("Call Trigger", "")
    trigger_for_ai_call = fields.get("Trigger for AI Call", "")
    ai_call_error = fields.get("AI Call Error", "")
    has_call = bool(transcript)
    stages["ai_call_check"]["done"] = has_call
    stages["ai_call_check"]["detail"] = qualification or ("Call completed" if has_call else "Waiting on AI call data")
    stages["ai_call_check"]["fields"] = [
        {"label": "Call Trigger", "value": call_trigger or "—"},
        {"label": "Trigger for AI Call", "value": trigger_for_ai_call or "—"},
        {"label": "Transcript", "value": transcript or "—", "type": "transcript"},
        {"label": "AI Call Error", "value": ai_call_error or "—"},
    ]


    # 6. Payment Link
    payment_link = _normalize_url(fields.get("Payment Link", ""))
    sanitized_link = _normalize_url(get_first_field(fields, PIPELINE_FIELD_CANDIDATES["sanitized_link"], ""))
    quote_value = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["quote_value"], "")
    revised_quote_value = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["revised_quote_value"], "")
    currency = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["currency"], "")
    products = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["products"], "")
    payment_visits = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["payment_visits"], 0)

    mockup_raw = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["mockup_attachment"], None)
    mockup_urls = []
    if isinstance(mockup_raw, list) and mockup_raw:
        mockup_urls = [item.get("url") for item in mockup_raw if isinstance(item, dict) and item.get("url")]
    elif isinstance(mockup_raw, str) and mockup_raw:
        mockup_urls = [_normalize_url(u.strip()) for u in mockup_raw.split(",") if u.strip()]

    stages["payment_link"]["fields"] = [
        {"label": "Payment Link", "value": payment_link or "—", "type": "link"},
        {"label": "Sanitized Link", "value": sanitized_link or "—", "type": "link"},
        {"label": "Avg. Quote Value", "value": quote_value or "—"},
        {"label": "Revised Avg. Quote Value", "value": revised_quote_value or "—"},
        {"label": "Currency", "value": currency or "—"},
        {"label": "Products", "value": products or "—"},
        {"label": "Payment Link Visits", "value": payment_visits or 0},
        {"label": "Mockup Images", "value": mockup_urls, "type": "image_thumbs"},
    ]

    # 7. Journey
    journey = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["journey"], "")
    stages["journey"]["done"] = bool(journey)
    stages["journey"]["detail"] = journey or "No journey data yet"
    stages["journey"]["fields"] = [{"label": "Journey", "value": journey or "—"}]

    return {"email": email, "record_id": record["id"], "stages": stages, "order": order}



def render_record_as_image(record_data, title="Airtable Record"):
    lines = [title, ""]
    if record_data is None:
        lines.append("No record found in Airtable")
    else:
        for k, v in record_data.items():
            lines.append(f"{k}: {v if v else '(empty)'}")

    line_height = 28
    width, height = 600, line_height * len(lines) + 40
    img = Image.new("RGB", (width, height), color=(10, 10, 15))
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("arial.ttf", 16)
    except Exception:
        font = ImageFont.load_default()

    y = 20
    for line in lines:
        color = (76, 224, 210) if y == 20 else (226, 232, 240)
        draw.text((20, y), line, fill=color, font=font)
        y += line_height

    buf = BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def get_first_field(fields, candidates, default=""):
    """Return the first matching field value from a list of possible field-name spellings."""
    for c in candidates:
        if c in fields and fields[c] not in (None, ""):
            return fields[c]
    return default





#payment link check 
def get_payment_link_check(base_id, leads_table, email):
    """Standalone check: does this lead have a payment link set, and are
    mockup images available? Used by the separate Payment Link Check tab."""
    record = find_airtable_record(base_id, leads_table, "Email", email, max_wait=3)
    if not record:
        return {"found": False, "email": email}

    fields = record["fields"]
    payment_link = _normalize_url(fields.get("Payment Link", ""))
    sanitized_link = _normalize_url(get_first_field(fields, PIPELINE_FIELD_CANDIDATES["sanitized_link"], ""))
    quote_value = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["quote_value"], "")
    revised_quote_value = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["revised_quote_value"], "")
    payment_visits = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["payment_visits"], 0)

    image_raw = get_first_field(fields, PIPELINE_FIELD_CANDIDATES["image_attachment"], None)
    image_urls = []
    if isinstance(image_raw, list) and image_raw:
        image_urls = [item.get("url") for item in image_raw if isinstance(item, dict) and item.get("url")]
    elif isinstance(image_raw, str) and image_raw:
        image_urls = [_normalize_url(u.strip()) for u in image_raw.split(",") if u.strip()]

    return {
        "found": True,
        "email": email,
        "record_id": record["id"],
        "has_payment_link": bool(payment_link),
        "has_mockup_images": bool(image_urls),
        "payment_link": payment_link or None,
        "sanitized_link": sanitized_link or None,
        "quote_value": quote_value or None,
        "revised_quote_value": revised_quote_value or None,
        "payment_link_visits": payment_visits or 0,
        "mockup_images": image_urls,
    }
