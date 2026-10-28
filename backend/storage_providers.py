
"""
storage_providers.py

Generic storage abstraction so api.py and cleanup_screenshots.py work against
either Cloudinary or Supabase without changing their own logic.

Each provider exposes:
    upload_image(png_bytes, folder, name) -> str (public url)
    list_images(folder)                   -> list[{"id": str, "created_at": datetime, "url": str}]
    delete_images(ids)                    -> None

Switch providers by setting STORAGE_PROVIDER=cloudinary|supabase in .env
"""

import os
from abc import ABC, abstractmethod
from datetime import datetime
from typing import List, Dict


class StorageProvider(ABC):
    @abstractmethod
    def upload_image(self, png_bytes: bytes, folder: str, name: str) -> str:
        """Upload PNG bytes to folder/name and return a public URL."""
        raise NotImplementedError

    @abstractmethod
    def list_images(self, folder: str) -> List[Dict]:
        """Return all images in a folder/prefix, each as {'id', 'created_at', 'url'}."""
        raise NotImplementedError

    @abstractmethod
    def delete_images(self, ids: List[str]) -> None:
        """Delete images by their provider-specific id."""
        raise NotImplementedError


class CloudinaryProvider(StorageProvider):
    def __init__(self):
        import cloudinary
        import cloudinary.api
        import cloudinary.uploader
        self.uploader = cloudinary.uploader
        self.api = cloudinary.api
        cloudinary.config(
            cloud_name=os.environ["CLOUDINARY_CLOUD_NAME"],
            api_key=os.environ["CLOUDINARY_API_KEY"],
            api_secret=os.environ["CLOUDINARY_API_SECRET"],
            secure=True,
        )

    def upload_image(self, png_bytes: bytes, folder: str, name: str) -> str:
        result = self.uploader.upload(
            png_bytes, folder=folder, public_id=name, resource_type="image"
        )
        return result["secure_url"]

    def list_images(self, folder: str) -> List[Dict]:
        images = []
        next_cursor = None
        while True:
            kwargs = {"type": "upload", "prefix": folder, "max_results": 500}
            if next_cursor:
                kwargs["next_cursor"] = next_cursor
            result = self.api.resources(**kwargs)
            for r in result.get("resources", []):
                images.append({
                    "id": r["public_id"],
                    "created_at": datetime.strptime(r["created_at"], "%Y-%m-%dT%H:%M:%SZ"),
                    "url": r.get("secure_url"),
                })
            next_cursor = result.get("next_cursor")
            if not next_cursor:
                break
        return images

    def delete_images(self, ids: List[str]) -> None:
        if not ids:
            return
        # Cloudinary allows max 100 public_ids per delete call
        for i in range(0, len(ids), 100):
            self.api.delete_resources(ids[i:i + 100])


class SupabaseProvider(StorageProvider):
    def __init__(self, bucket: str = None):
        from supabase import create_client
        self.bucket = bucket or os.environ.get("SUPABASE_BUCKET", "Screenshots")
        key = os.environ.get("SUPABASE_KEY") or os.environ.get("SUPABASE_SERVICE_KEY")
        if not key:
            raise RuntimeError("Set SUPABASE_KEY (secret/service key) in .env")
        self.client = create_client(os.environ["SUPABASE_URL"], key)

    def _bucket(self):
        return self.client.storage.from_(self.bucket)

    def upload_image(self, png_bytes: bytes, folder: str, name: str) -> str:
        path = f"{folder}/{name}.png"
        self._bucket().upload(
            path, png_bytes, {"content-type": "image/png", "upsert": "true"}
        )
        return self._bucket().get_public_url(path).rstrip("?")

    def list_images(self, folder: str) -> List[Dict]:
        images = []
        offset, page = 0, 1000
        while True:
            files = self._bucket().list(folder, {"limit": page, "offset": offset})
            for f in files:
                name = f.get("name", "")
                if not f.get("id") or name.startswith("."):
                    continue  # skip sub-folders and placeholder files
                raw = f.get("created_at") or (f.get("metadata") or {}).get("lastModified")
                if not raw:
                    continue
                try:
                    created_at = datetime.fromisoformat(raw.replace("Z", "+00:00"))
                except ValueError:
                    continue
                path = f"{folder}/{name}"
                images.append({
                    "id": path,
                    "created_at": created_at,
                    "url": self._bucket().get_public_url(path).rstrip("?"),
                })
            if len(files) < page:
                break
            offset += page
        return images

    def delete_images(self, ids: List[str]) -> None:
        if not ids:
            return
        for i in range(0, len(ids), 100):
            self._bucket().remove(ids[i:i + 100])


def get_provider() -> StorageProvider:
    """Reads STORAGE_PROVIDER env var ('cloudinary' or 'supabase') and returns the matching provider."""
    provider_name = os.environ.get("STORAGE_PROVIDER", "cloudinary").lower()
    if provider_name == "cloudinary":
        return CloudinaryProvider()
    elif provider_name == "supabase":
        return SupabaseProvider()
    raise ValueError(f"Unknown STORAGE_PROVIDER: {provider_name}")