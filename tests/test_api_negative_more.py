import io
import pytest
from fastapi.testclient import TestClient

from PHOENIX_CORE.web_app.web_app.main import app


client = TestClient(app)


def test_audio_analyze_oversize_file_rejected_or_handled():
    # create a temp ~25MB file on disk and stream it to avoid memory pressure
    import tempfile
    size_mb = 25
    tmp = tempfile.NamedTemporaryFile(prefix='big_audio_', suffix='.wav', delete=False)
    try:
        # write 1MB chunks
        chunk = b"0" * (1024 * 1024)
        for _ in range(size_mb):
            tmp.write(chunk)
        tmp.flush()
        tmp.seek(0)
        with open(tmp.name, 'rb') as fh:
            files = {'file': ('big.wav', fh, 'audio/wav')}
            data = {'user_id': '1', 'mode': 'cloud'}
            resp = client.post('/api/audio/analyze', files=files, data=data)
        # Server may reject with 413/400/422 or handle differently; assert non-200
        assert resp.status_code != 200
    finally:
        try:
            tmp.close()
        except Exception:
            pass


def test_malformed_multipart_returns_400_or_422():
    # Send a raw body with multipart content-type but no boundary
    headers = {'Content-Type': 'multipart/form-data'}
    # intentionally malformed body (no boundary separators)
    body = b"this-is-not-valid-multipart"
    resp = client.post('/api/models/upload', content=body, headers=headers)
    assert resp.status_code in (400, 422)
