from flask import Flask, jsonify, request
from flask_cors import CORS
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import cloudinary
import cloudinary.uploader
import cloudinary.api
import os
import time
import schedule
import threading
from datetime import datetime
from urllib.parse import urlparse
from dotenv import load_dotenv

load_dotenv() 

from airtable_utils import (
    check_prospect_mapping,
    find_airtable_record,
    find_all_airtable_records,
    find_latest_record_by_domain,
    find_records_created_today, 
    build_lead_pipeline,
    get_first_field,
    get_lead_pipeline_status,
    render_record_as_image,
)
import db

load_dotenv()
print("DEBUG QUICKSIGNAGE_LEADS_TABLE:", repr(os.getenv("QUICKSIGNAGE_LEADS_TABLE")))
app = Flask(__name__)
CORS(app)
db.init_db()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True,
)

CHROMEDRIVER_PATH = os.getenv("CHROMEDRIVER_PATH", "chromedriver.exe")

PROJECTS = [
    {
        "id": "signmakerz", "name": "Signmakerz.com", "folder": "Signmakerz.com",
        "url": "https://www.signmakerz.com/pages/free-quote",
        "airtable_base_id": os.getenv("SIGNMAKERZ_BASE_ID", ""),
        "airtable_table": os.getenv("SIGNMAKERZ_LEADS_TABLE", "Leads"),
        "airtable_prospect_table": os.getenv("AIRTABLE_PROSPECT_TABLE", "Leads"),
    },
    {
        "id": "signs_inc", "name": "Signs Inc", "folder": "Signs_inc",
        "url": "https://signs.inc/pages/signage",
        "airtable_base_id": os.getenv("SIGNS_INC_BASE_ID", ""),
        "airtable_table": os.getenv("SIGNS_INC_LEADS_TABLE", "Leads"),
        "airtable_prospect_table": os.getenv("AIRTABLE_PROSPECT_TABLE", "Leads"),
    },
    {
        "id": "signize", "name": "Signize.us", "folder": "Signize.us",
        "url": "https://signize.us/pages/custom-business-sign",
        "airtable_base_id": os.getenv("SIGNIZE_BASE_ID", ""),
        "airtable_table": os.getenv("SIGNIZE_LEADS_TABLE", "Signize"),
        "airtable_prospect_table": os.getenv("AIRTABLE_PROSPECT_TABLE", "Leads"),
    },
    {
        "id": "signage_inc", "name": "Signage.inc", "folder": "Signage.inc",
        "url": "https://signage.inc/pages/custom-business-sign",
        "airtable_base_id": os.getenv("SIGNAGE_INC_BASE_ID", ""),
        "airtable_table": os.getenv("SIGNAGE_INC_LEADS_TABLE", "Leads"),
        "airtable_prospect_table": os.getenv("AIRTABLE_PROSPECT_TABLE", "Leads"),
    },
    {
        "id": "quicksignage", "name": "QuickSignage.com", "folder": "QuickSignage.com",
        "url": "https://quicksignage.com/pages/quicksignage-info",
        "airtable_base_id": os.getenv("QUICKSIGNAGE_BASE_ID", ""),
        "airtable_table": os.getenv("QUICKSIGNAGE_LEADS_TABLE", "Leads"),
        "airtable_prospect_table": os.getenv("AIRTABLE_PROSPECT_TABLE", "Leads"),
    },
]

TEST_DATA = {
    "name": "Lead Dashboard Test",
    "email": "zainabbashir.codeblue@gmail.com",
    "phone": "+1 (276) 786-4577",
    "image": os.getenv("TEST_IMAGE_PATH", "C:\\LeadpageTesting\\CodeBlue.png"),
}


def get_project(project_id):
    return next((p for p in PROJECTS if p["id"] == project_id), None)


def get_driver():
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=1440,900")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    driver = webdriver.Chrome(options=options)
    driver.set_page_load_timeout(30)
    return driver

def full_page_screenshot(driver):
    total_height = driver.execute_script("return document.body.scrollHeight")
    driver.set_window_size(1440, min(total_height, 8000))
    time.sleep(2)
    return driver.get_screenshot_as_png()


def slug_from_url(url):
    path = urlparse(url).path.strip("/")
    return path.replace("/", "_") if path else "home"


def discover_pages(driver, base_url, max_pages=6):
    domain = urlparse(base_url).netloc
    pages = []
    try:
        driver.get(base_url)
        time.sleep(3)
        seen = set()
        for link in driver.find_elements(By.TAG_NAME, "a"):
            try:
                href = link.get_attribute("href")
                if not href:
                    continue
                parsed = urlparse(href)
                if parsed.scheme not in ("http", "https") or parsed.netloc != domain:
                    continue
                clean = href.split("#")[0].rstrip("/")
                if clean in seen or clean == base_url.rstrip("/"):
                    continue
                if any(clean.lower().endswith(ext) for ext in (".pdf", ".jpg", ".png", ".zip")):
                    continue
                seen.add(clean)
                pages.append(clean)
                if len(pages) >= max_pages:
                    break
            except Exception:
                continue
    except Exception as e:
        print(f"  discover_pages ERROR: {e}")
    return pages


def upload_screenshot(png_bytes, folder, label, project_name):
    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    pub_id = f"{project_name}_{timestamp}" if not label else f"{project_name}_{label}_{timestamp}"
    tags = [folder] if not label else [folder, label]
    result = cloudinary.uploader.upload(
        png_bytes, folder=folder, public_id=pub_id, resource_type="image", tags=tags
    )
    return result["secure_url"]


def try_fill_field(driver, selectors, value):
    for sel in selectors:
        try:
            el = WebDriverWait(driver, 3).until(EC.presence_of_element_located(sel))
            el.clear()
            el.send_keys(value)
            return True
        except Exception:
            continue
    return False


def try_upload_file(driver, image_path):
    try:
        els = driver.find_elements(By.CSS_SELECTOR, "input[type='file']")
        for el in els:
            try:
                driver.execute_script(
                    "arguments[0].style.display='block'; arguments[0].style.opacity='1';", el
                )
                el.send_keys(image_path)
                time.sleep(3)
                return True
            except Exception:
                continue
    except Exception:
        pass
    return False


def fill_form(driver):
    try_fill_field(driver, [
        (By.CSS_SELECTOR, "input[name='name']"),
        (By.CSS_SELECTOR, "input[placeholder*='Name' i]"),
        (By.CSS_SELECTOR, "input[id*='name' i]"),
        (By.XPATH, "//input[@type='text'][1]"),
    ], TEST_DATA["name"])
    try_fill_field(driver, [
        (By.CSS_SELECTOR, "input[type='email']"),
        (By.CSS_SELECTOR, "input[name='email']"),
        (By.CSS_SELECTOR, "input[placeholder*='Email' i]"),
    ], TEST_DATA["email"])
    try_fill_field(driver, [
        (By.CSS_SELECTOR, "input[type='tel']"),
        (By.CSS_SELECTOR, "input[name='phone']"),
        (By.CSS_SELECTOR, "input[placeholder*='Phone' i]"),
        (By.CSS_SELECTOR, "input[placeholder*='Mobile' i]"),
    ], TEST_DATA["phone"])
    try_upload_file(driver, TEST_DATA["image"])
    time.sleep(1)


def click_submit(driver):
    driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
    time.sleep(1)
    driver.execute_script("window.scrollTo(0, 0);")
    time.sleep(0.5)
    try:
        for btn in driver.find_elements(By.TAG_NAME, "button"):
            try:
                txt = btn.text.strip().upper()
                if any(kw in txt for kw in ["GET FREE", "QUOTE", "MOCKUP", "SUBMIT", "SEND", "GET NOW"]):
                    driver.execute_script("arguments[0].scrollIntoView({block:'center'});", btn)
                    time.sleep(0.5)
                    driver.execute_script("arguments[0].click();", btn)
                    return True
            except Exception:
                continue
    except Exception:
        pass
    for sel in ["button[type='submit']", "input[type='submit']"]:
        for el in driver.find_elements(By.CSS_SELECTOR, sel):
            try:
                driver.execute_script("arguments[0].scrollIntoView({block:'center'});", el)
                time.sleep(0.5)
                driver.execute_script("arguments[0].click();", el)
                return True
            except Exception:
                continue
    return False


def enforce_image_retention(folder, keep=100):
    try:
        resources = cloudinary.api.resources(type="upload", prefix=f"{folder}/", max_results=500)
        items = sorted(resources.get("resources", []), key=lambda r: r["created_at"], reverse=True)
        for r in items[keep:]:
            cloudinary.uploader.destroy(r["public_id"])
    except Exception as e:
        print(f"  ERROR deleting: {e}")


def auto_screenshot_job():
    print(f"\nAuto job: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    for project in PROJECTS:
        name, folder, url = project["name"], project["folder"], project["url"]
        driver = None
        try:
            driver = get_driver()
            inner_pages = discover_pages(driver, url)
            for page_url in [url] + inner_pages:
                try:
                    try:
                        driver.get(page_url)
                    except Exception:
                        continue
                    time.sleep(5)
                    png = full_page_screenshot(driver)
                    label = "" if page_url == url else slug_from_url(page_url)
                    upload_screenshot(png, folder, label, name)
                except Exception as e:
                    print(f"  ERROR on {page_url}: {e}")
        except Exception as e:
            print(f"  ERROR: {e}")
        finally:
            if driver:
                driver.quit()
        enforce_image_retention(folder, keep=100)


def run_scheduler():
    auto_screenshot_job()
    schedule.every(15).minutes.do(auto_screenshot_job)
    while True:
        schedule.run_pending()
        time.sleep(30)



@app.route("/projects", methods=["GET"])
def get_projects():
    return jsonify([{k: v for k, v in p.items() if k not in ("airtable_base_id",)} for p in PROJECTS])


@app.route("/screenshots/<folder>", methods=["GET"])
def get_screenshots(folder):
    label = request.args.get("label", None)
    try:
        tag = label if label else folder
        resources = cloudinary.api.resources_by_tag(tag, max_results=500, resource_type="image")
        items = sorted(resources.get("resources", []), key=lambda r: r["created_at"], reverse=True)
        items = [r for r in items if r["public_id"].startswith(folder + "/")]
        if label:
            items = [r for r in items if f"_{label}_" in r["public_id"]]
        return jsonify([{"url": r["secure_url"], "created_at": r["created_at"], "public_id": r["public_id"]} for r in items])
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/screenshots-auto/<folder>", methods=["GET"])
def get_auto_screenshots(folder):
    try:
        resources = cloudinary.api.resources(type="upload", prefix=f"{folder}/", max_results=500)
        items = sorted(resources.get("resources", []), key=lambda r: r["created_at"], reverse=True)
        items = [r for r in items if "_formfilling_" not in r["public_id"] and "_after_" not in r["public_id"]]
        return jsonify([{"url": r["secure_url"], "created_at": r["created_at"], "public_id": r["public_id"]} for r in items])
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/run/<project_id>", methods=["POST"])
def run_project(project_id):
    project = get_project(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404

    folder, name, url = project["folder"], project["name"], project["url"]
    result = {"formfilling": None, "after": None, "submitted": False, "error": None}

    driver = None
    try:
        driver = get_driver()
        try:
            driver.get(url)
        except Exception:
            pass
        time.sleep(5)
        driver.set_window_size(1440, 900)
        driver.execute_script("window.scrollTo(0,0);")
        time.sleep(1)

        fill_form(driver)
        result["formfilling"] = upload_screenshot(full_page_screenshot(driver), folder, "formfilling", name)

        driver.set_window_size(1440, 900)
        time.sleep(1)
        result["submitted"] = click_submit(driver)
        time.sleep(7)

        result["after"] = upload_screenshot(full_page_screenshot(driver), folder, "after", name)
    except Exception as e:
        result["error"] = str(e)
    finally:
        if driver:
            driver.quit()

    status = "pass" if result["submitted"] and not result["error"] else ("error" if result["error"] else "fail")
    db.log_run(project_id, name, "run", status, detail=result.get("error") or "Form filled & submitted")
    return jsonify(result)

from urllib.parse import urlparse


@app.route("/api/test/prospect/<project_id>", methods=["POST"])
def run_prospect_test(project_id):
    project = get_project(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404

    base_id = os.getenv("AIRTABLE_BASE_ID")
    table_name = project["airtable_prospect_table"]
    domain = urlparse(project["url"]).netloc.replace("www.", "").lower()

    driver = None
    try:
        driver = get_driver()
        try:
            driver.get(project["url"])
        except Exception:
            pass
        time.sleep(5)
        driver.set_window_size(1440, 900)
        fill_form(driver)
        driver.execute_script("document.activeElement && document.activeElement.blur();")
        filled_url = upload_screenshot(full_page_screenshot(driver), project["folder"], "prospect_form", project["name"])
        time.sleep(6)
        driver.get("about:blank")
        time.sleep(2)
    finally:
        if driver:
            driver.quit()


    record = find_latest_record_by_domain(base_id, table_name, "Page URL", domain, max_wait=15)

    if not record:
        result = {"status": "fail", "reason": "record_not_found"}
    else:
        at_fields = record["fields"]
        mismatches = {}
        all_fields = {}
        field_map = {"name": "Name", "email": "Email", "phone": "Phone"}
        for local_key, at_key in field_map.items():
            expected = str(TEST_DATA.get(local_key, "")).strip()
            actual = str(at_fields.get(at_key, "")).strip()
            matched = (expected == actual) if expected else True
            all_fields[local_key] = {"expected": expected, "actual": actual, "matched": matched}
            if expected and not matched:
                mismatches[local_key] = {"expected": expected, "actual": actual}
        result = {
            "status": "pass" if not mismatches else "fail",
            "fields": all_fields,
            "mismatches": mismatches,
            "record_id": record["id"],
        }

    record_fields = record["fields"] if record else None
    at_img = render_record_as_image(record_fields, title=f"{project['name']} - Airtable Record")
    at_url = upload_screenshot(at_img, project["folder"], "prospect_airtable", project["name"])

    result["form_screenshot"] = filled_url
    result["airtable_screenshot"] = at_url

    db.log_run(project_id, project["name"], "prospect", result["status"],
                detail="Mapping verified" if result["status"] == "pass" else result.get("reason", "Mismatch found"))
    return jsonify(result)

@app.route("/api/test/aicall/<project_id>", methods=["POST"])
def run_aicall_test(project_id):
    project = get_project(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404

    base_id = project["airtable_base_id"]
    leads_table = project["airtable_table"]

    driver = None
    try:
        driver = get_driver()
        try:
            driver.get(project["url"])
        except Exception:
            pass
        time.sleep(5)
        driver.set_window_size(1440, 900)
        fill_form(driver)
        click_submit(driver)
        time.sleep(5)
    finally:
        if driver:
            driver.quit()

    record = find_airtable_record(base_id, leads_table, "Email", TEST_DATA["email"], max_wait=15)
    if not record:
        db.log_run(project_id, project["name"], "aicall", "fail", detail="record_not_found")
        return jsonify({"status": "fail", "reason": "record_not_found"})

    call_fields = {}
    waited, max_call_wait = 0, 120
    while waited < max_call_wait:
        record = find_airtable_record(base_id, leads_table, "Email", TEST_DATA["email"], max_wait=1)
        f = record["fields"] if record else {}
        if f.get("Call Summary") or f.get("Call Transcript"):
            call_fields = {
                "qualification": f.get("Qualification", ""),
                "summary": f.get("Call Summary", ""),
                "transcript": f.get("Call Transcript", ""),
            }
            break
        time.sleep(5)
        waited += 5

    if not call_fields:
        db.log_run(project_id, project["name"], "aicall", "fail", detail="call_data_missing")
        return jsonify({"status": "fail", "reason": "call_data_missing"})

    db.log_run(project_id, project["name"], "aicall", "pass", detail=call_fields.get("qualification", ""))
    return jsonify({"status": "pass", "call_data": call_fields})


@app.route("/api/check-duplicate-across-bases", methods=["POST"])
def check_duplicate_across_bases():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    if not email:
        return jsonify({"error": "email is required"}), 400

    results = []
    any_found = False
    for project in PROJECTS:
        if not project["airtable_base_id"]:
            results.append({"project": project["name"], "project_id": project["id"],
                             "found": False, "count": 0, "matched_names": [], "skipped": True})
            continue
        records = find_all_airtable_records(project["airtable_base_id"], project["airtable_table"], "Email", email)
        matched_names = [r["fields"].get("Name", "(no name)") for r in records]
        if records:
            any_found = True
        results.append({
            "project": project["name"], "project_id": project["id"],
            "found": len(records) > 0, "count": len(records), "matched_names": matched_names,
        })

    db.log_run("all", "All Projects", "duplicate", "fail" if any_found else "pass",
                detail=f"checked {email}")
    return jsonify({"email": email, "name": name, "results": results})


# @app.route("/api/leads/pipeline/<project_id>", methods=["GET"])
# def lead_pipeline(project_id):
#     """Full-funnel status for a single email: submitted -> qualified -> duplicate-checked."""
#     project = get_project(project_id)
#     if not project:
#         return jsonify({"error": "Project not found"}), 404

#     email = request.args.get("email", TEST_DATA["email"])
#     other_projects = [
#         {"name": p["name"], "base_id": p["airtable_base_id"], "table": p["airtable_table"]}
#         for p in PROJECTS if p["id"] != project_id and p["airtable_base_id"]
#     ]
#     result = get_lead_pipeline_status(
#         project["airtable_base_id"], project["airtable_table"], email, other_projects
#     )
#     return jsonify(result)



@app.route("/api/leads/pipeline/<project_id>", methods=["GET"])
def lead_pipeline(project_id):
    """7-stage funnel: submitted -> duplicate check -> image/website -> spam check -> AI call check -> payment link -> journey."""
    project = get_project(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404

    email = request.args.get("email", TEST_DATA["email"])
    other_projects = [
        {"name": p["name"], "base_id": p["airtable_base_id"], "table": p["airtable_table"]}
        for p in PROJECTS if p["id"] != project_id and p["airtable_base_id"]
    ]
    result = build_lead_pipeline(
        project["airtable_base_id"], project["airtable_table"], email, other_projects
    )
    return jsonify(result)







@app.route("/api/lead-info/<project_id>", methods=["GET"])
def lead_info(project_id):
    """Looks up Journey, Payment Link Visits, and isSpam for a given email in this project's leads table."""
    project = get_project(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404

    email = request.args.get("email", "").strip()
    if not email:
        return jsonify({"error": "email is required"}), 400

    base_id = project["airtable_base_id"]
    leads_table = project["airtable_table"]

    record = find_airtable_record(base_id, leads_table, "Email", email, max_wait=3)
    if not record:
        return jsonify({"found": False})

    fields = record["fields"]
    journey = get_first_field(fields, ["Journey"], "")
    payment_visits = get_first_field(
        fields,
        ["Payment Link Visits", "Payment link visit", "Payment Link Visit", "Payment link visits"],
        0,
    )
    is_spam = fields.get("isSpam", fields.get("Is Spam", False))

    return jsonify({
        "found": True,
        "record_id": record["id"],
        "journey": journey,
        "payment_link_visits": payment_visits,
        "is_spam": is_spam,
    })

CREATED_FIELD_CANDIDATES = [
    "Pk Time Created_at_Auto_AT",
    "Pk Created_at_Auto_AT",
    "pk Created_at_Auto_AT",
    "Created_at_Auto_AT",
]

@app.route("/api/leads/today/<project_id>", methods=["GET"])
def leads_today(project_id):
    project = get_project(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404

    records = find_records_created_today(project["airtable_base_id"], project["airtable_table"])

    leads = []
    for r in records:
        f = r["fields"]
        dup_status = f.get("Duplication Status", [])
        if isinstance(dup_status, str):
            dup_status = [dup_status]
        transcript = f.get("Transcript", "")


        created_at = get_first_field(f, CREATED_FIELD_CANDIDATES, r.get("createdTime", ""))
        leads.append({
    "id": r["id"],
    "name": f.get("Name", "(no name)"),
    "duplication_status": dup_status,
    "has_transcript": bool(transcript),
    "transcript": transcript,
    "call_trigger": f.get("Call Trigger", ""),
    "record_source": f.get("Record Source", ""),
    "trigger_for_ai_call": f.get("Trigger for AI Call", ""),
    "ai_call_error": f.get("AI Call Error", ""),
    "created_at": created_at,   
})

    return jsonify({"leads": leads, "count": len(leads)})

@app.route("/api/analytics/overview", methods=["GET"])
def analytics_overview():
    summary = db.get_summary([p["id"] for p in PROJECTS])
    recent = db.get_recent_runs(limit=20)
    return jsonify({"summary": summary, "recent": recent})


@app.route("/api/analytics/runs", methods=["GET"])
def analytics_runs():
    project_id = request.args.get("project_id")
    limit = int(request.args.get("limit", 50))
    return jsonify(db.get_recent_runs(limit=limit, project_id=project_id))


if __name__ == "__main__":
    scheduler_thread = threading.Thread(target=run_scheduler, daemon=True)
    scheduler_thread.start()
    app.run(host="0.0.0.0", port=5000, debug=True, use_reloader=False)
