import io
import pytest
from fastapi.testclient import TestClient

from PHOENIX_CORE.web_app.web_app.main import app


client = TestClient(app)


def test_audio_analyze_missing_file_returns_422():
    # missing the 'file' part
    data = {'user_id': '1', 'mode': 'cloud'}
    resp = client.post('/api/audio/analyze', data=data)
    assert resp.status_code in (400, 422)


def test_audio_analyze_unsupported_mime_returns_415_or_400():
    # send a text file pretending to be audio
    f = io.BytesIO(b"this is not audio")
    files = {'file': ('not_audio.txt', f, 'text/plain')}
    data = {'user_id': '1', 'mode': 'cloud'}
    resp = client.post('/api/audio/analyze', files=files, data=data)
    # Accept either 400/415 depending on server implementation
    assert resp.status_code in (400, 415, 422)


def test_models_upload_missing_userid_returns_422_or_400():
    # send a file but omit user_id
    f = io.BytesIO(b"fake model contents")
    files = {'file': ('model.bin', f, 'application/octet-stream')}
    resp = client.post('/api/models/upload', files=files)
    assert resp.status_code in (400, 422)
