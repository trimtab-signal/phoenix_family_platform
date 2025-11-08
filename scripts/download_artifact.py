import urllib.request, zipfile, io, os, sys
"""
Download a GitHub Actions artifact ZIP and extract backend_install.log.

Flow:
 1) Call the GitHub API to get artifact metadata (requires Authorization header).
 2) The metadata contains an `archive_download_url` which is a pre-signed storage URL.
 3) Download that URL WITHOUT sending Authorization (S3 rejects Authorization headers meant for GitHub).

Usage:
  - Set environment variable GITHUB_TOKEN with a short-lived PAT having repo:read (if needed for private artifacts)
  - Optionally pass the artifact id as the first argument. Otherwise the script uses a hardcoded artifact id.
"""

ARTIFACT_ID = sys.argv[1] if len(sys.argv) > 1 else '4181718469'

api_url = f'https://api.github.com/repos/classicwilly/phoenix_family_platform/actions/artifacts/{ARTIFACT_ID}'
out = os.path.abspath(f'C:\\the_tits\\backend_install_artifact_{ARTIFACT_ID}.zip')

token = os.environ.get('GITHUB_TOKEN') or os.environ.get('GH_TOKEN')
if not token:
    print('GITHUB_TOKEN environment variable not set. Please set it to a PAT with repo:read or actions:read and re-run.')
    sys.exit(1)

print('Fetching artifact metadata from', api_url)
req = urllib.request.Request(api_url, headers={'Accept': 'application/vnd.github+json', 'Authorization': f'Bearer {token}'})
try:
    with urllib.request.urlopen(req, timeout=30) as resp:
        meta = resp.read().decode('utf-8')
except urllib.error.HTTPError as e:
    print(f'HTTP Error fetching metadata: {e.code} {e.reason}')
    body = e.read().decode('utf-8', errors='replace')
    print('Response body (first 800 chars):')
    print(body[:800])
    sys.exit(1)

import json
try:
    meta_json = json.loads(meta)
    download_url = meta_json.get('archive_download_url')
    if not download_url:
        print('archive_download_url not found in metadata; metadata:')
        print(meta[:2000])
        sys.exit(1)
except Exception as ex:
    print('Failed to parse metadata JSON:', ex)
    sys.exit(1)

print('Downloading artifact from pre-signed URL (no auth header)')
try:
    # Download without Authorization header to avoid S3 rejecting the request
    # Some GitHub artifact download URLs are API endpoints that redirect to storage;
    # perform a first request to the API endpoint with Authorization disabled for the final redirect.
    # We'll use requests so we can disable automatic redirect following and then fetch the Location URL without auth.
    try:
        import requests
    except Exception:
        print('The `requests` library is required for authenticated artifact download flow. Please install it in your environment and retry.')
        sys.exit(1)

    api_download_url = f'https://api.github.com/repos/classicwilly/phoenix_family_platform/actions/artifacts/{ARTIFACT_ID}/zip'
    headers_api = {'Accept': 'application/vnd.github+json', 'Authorization': f'Bearer {token}'}
    resp_api = requests.get(api_download_url, headers=headers_api, allow_redirects=False, timeout=60)
    if resp_api.status_code in (301, 302, 307, 308):
        location = resp_api.headers.get('Location')
        if not location:
            print('Redirect received but no Location header found; response headers:')
            print(resp_api.headers)
            sys.exit(1)
        # Now fetch the pre-signed URL WITHOUT Authorization header
        resp_final = requests.get(location, headers={'Accept': 'application/zip'}, stream=True, timeout=120)
        if resp_final.status_code != 200:
            print(f'HTTP Error downloading artifact from redirected URL: {resp_final.status_code} {resp_final.reason}')
            print('Response headers:', resp_final.headers)
            body = resp_final.content.decode('utf-8', errors='replace')[:800]
            print('Response body (first 800 chars):')
            print(body)
            sys.exit(1)
        data = resp_final.content
    elif resp_api.status_code == 200:
        # API returned content directly
        data = resp_api.content
    else:
        print(f'Unexpected status code from artifact API download endpoint: {resp_api.status_code} {resp_api.reason}')
        print('Response body (first 800 chars):')
        print(resp_api.text[:800])
        sys.exit(1)
except urllib.error.HTTPError as e:
    print(f'HTTP Error downloading artifact: {e.code} {e.reason}')
    body = e.read().decode('utf-8', errors='replace')
    print('Response body (first 800 chars):')
    print(body[:800])
    sys.exit(1)
except Exception as ex:
    print('Download failed:', ex)
    sys.exit(1)

with open(out, 'wb') as f:
    f.write(data)
print('Saved to', out)

dest = os.path.abspath(f'C:\\the_tits\\artifacts\\artifact_{ARTIFACT_ID}')
os.makedirs(dest, exist_ok=True)
try:
    with zipfile.ZipFile(out) as z:
        z.extractall(dest)
    print('Extracted to', dest)
except zipfile.BadZipFile:
    print('Downloaded file is not a valid zip archive; aborting')
    sys.exit(1)

log = os.path.join(dest, 'backend_install.log')
if os.path.exists(log):
    with open(log, 'rb') as f:
        content = f.read().decode('utf-8', errors='replace')
    lines = content.splitlines()
    print('\n---- last 200 lines of backend_install.log ----\n')
    for l in lines[-200:]:
        print(l)
else:
    print('backend_install.log not found in artifact. Files in artifact:')
    for root, _, files in os.walk(dest):
        for fn in files:
            print(' -', os.path.relpath(os.path.join(root, fn), dest))
