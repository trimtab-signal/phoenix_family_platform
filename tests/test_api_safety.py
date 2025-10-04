import io
import pytest
from fastapi.testclient import TestClient

from PHOENIX_CORE.web_app.web_app.main import app


client = TestClient(app)


def test_models_upload_rejects_path_traversal_filename():
    # attempt to upload with a filename that tries directory traversal
    f = io.BytesIO(b"fake model")
    files = {'file': ('..\..\evil.bin', f, 'application/octet-stream')}
    resp = client.post('/api/models/upload', files=files)
    # server should not accept a traversal filename; assert not 200
    assert resp.status_code != 200


def test_models_upload_rejects_too_long_filename():
    # construct an extremely long filename (5k chars)
    long_name = 'a' * 5000 + '.bin'
    f = io.BytesIO(b"fake model")
    files = {'file': (long_name, f, 'application/octet-stream')}
    resp = client.post('/api/models/upload', files=files)
    # server should reject or sanitize long filenames; assert not 200
    assert resp.status_code != 200
