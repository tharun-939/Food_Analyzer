from fastapi.testclient import TestClient
from app.main import app

with TestClient(app) as client:
    r = client.get('/docs')
    print('docs', r.status_code)
    r2 = client.get('/auth/me')
    print('auth/me', r2.status_code)
    print('auth/me body:', r2.text)
