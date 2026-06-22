# Smart Foodie — Backend

FastAPI backend for Smart Foodie. Features:

- MongoDB (Motor) integration
- JWT authentication
- User profile management
- Image uploads
- Food analysis history (mocked analysis)
- Chat history (mocked responses)
- Dashboard statistics

Run locally:

```bash
python -m venv venv
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# edit .env with your MongoDB credentials
uvicorn app.main:app --reload
```

API is available at `http://127.0.0.1:8000` and uploads served at `/uploads`.
