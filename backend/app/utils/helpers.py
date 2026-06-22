from pathlib import Path

# Resolve project-level `backend` directory and keep uploads folder there
# helpers.py lives at backend/app/utils/helpers.py so parents[2] -> backend
BASE_DIR = Path(__file__).resolve().parents[2]
UPLOADS_DIR = BASE_DIR / "uploads"


def ensure_uploads_dir():
    """Ensure the shared backend/uploads directory exists and return its Path."""
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    return UPLOADS_DIR


def save_upload_file(upload_file, destination: Path) -> str:
    """Save an uploaded file-like object to `destination` and return its path."""
    # upload_file may be a FastAPI UploadFile (has .file) or similar
    with open(destination, "wb") as buffer:
        # read from file-like object in chunks for safety
        chunk = upload_file.file.read(1024 * 64)
        while chunk:
            buffer.write(chunk)
            chunk = upload_file.file.read(1024 * 64)
    return str(destination)
