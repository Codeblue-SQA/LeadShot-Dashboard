"""
cleanup_screenshots.py

Count-based cleanup: for each project/site, keeps only the most recent
KEEP_LAST_N screenshots in storage and deletes the rest.

Works against whichever provider is set in STORAGE_PROVIDER (cloudinary/supabase)
via storage_providers.get_provider() -- no changes needed here when you migrate
from Cloudinary to Supabase later, just flip the .env variable.

Run manually (from the backend/ folder, alongside api.py):
    python cleanup_screenshots.py

Or import and call from api.py / APScheduler / a route:
    from cleanup_screenshots import run_cleanup
"""

import os
import logging
from dotenv import load_dotenv

load_dotenv()  # must run before providers.py reads env vars

from storage_providers import get_provider

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

PROJECT_FOLDERS = [
    "signmakerz",
    "signsinc",
    "signize",
    "signageinc",
    "quicksignage",
]

KEEP_LAST_N = int(os.environ.get("SCREENSHOT_KEEP_LAST_N", 50))


def cleanup_project(provider, folder: str, keep_last_n: int = KEEP_LAST_N):
    try:
        images = provider.list_images(folder)
    except Exception as e:
        logger.error(f"[{folder}] failed to list images: {e}")
        return

    if len(images) <= keep_last_n:
        logger.info(f"[{folder}] {len(images)} images, under limit ({keep_last_n}) - nothing to delete")
        return

    images.sort(key=lambda img: img["created_at"], reverse=True)
    to_delete = images[keep_last_n:]
    ids_to_delete = [img["id"] for img in to_delete]

    try:
        provider.delete_images(ids_to_delete)
        logger.info(f"[{folder}] deleted {len(ids_to_delete)} old screenshots, kept {keep_last_n}")
    except Exception as e:
        logger.error(f"[{folder}] failed to delete images: {e}")


def run_cleanup():
    provider = get_provider()
    logger.info(f"Starting cleanup using provider: {provider.__class__.__name__}")
    for folder in PROJECT_FOLDERS:
        cleanup_project(provider, folder)
    logger.info("Cleanup finished")


if __name__ == "__main__":
    run_cleanup()