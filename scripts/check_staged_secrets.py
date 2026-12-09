"""Check Git blobs for private configuration and public API credential documents."""
import argparse
from pathlib import PurePosixPath
import re
import subprocess
import urllib.parse

from check_data_connections import load_credentials

KEY_FIELD = re.compile(r'^\s*(?:인증키|키)\s*[:：]\s*[A-Za-z0-9%_+/=-]{32,}\s*$', re.M)
ENDPOINT_FIELD = re.compile(r'(?:엔드포인트|End\s*Point)\s*[:：]\s*https://apis\.data\.go\.kr/', re.I)
KEY_ASSIGNMENT = re.compile(r'^\s*(?:OPS_TOKEN|SYNC_TOKEN|LANGFUSE_SECRET_KEY|[A-Z_]*API_KEY)\s*=\s*[\'\"]?[A-Za-z0-9%_+/=-]{24,}[\'\"]?\s*$', re.M)


def sensitive(path, body, supplied_keys):
    name = PurePosixPath(path).name.lower()
    if name == 'ai_api.txt' or name.startswith('.env') and name != '.env.example' or name.endswith('-local-login.json'):
        return True
    if any(key in body for key in supplied_keys):
        return True
    text = body.decode('utf-8-sig', errors='replace')
    return bool(KEY_ASSIGNMENT.search(text) or KEY_FIELD.search(text) and ENDPOINT_FIELD.search(text))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--credentials', action='append', default=[])
    parser.add_argument('--tracked', action='store_true', help='Check all files in the Git index, as used in CI.')
    args = parser.parse_args()
    keys = {form.encode() for file in args.credentials for entry in load_credentials(file)
            for form in (entry['key'], urllib.parse.quote(entry['key'], safe=''))}
    command = ['ls-files', '-z'] if args.tracked else ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z']
    paths = subprocess.check_output(['git', *command]).decode().split('\0')
    for path in filter(None, paths):
        body = subprocess.check_output(['git', 'show', ':' + path])
        if sensitive(path, body, keys):
            print('FAILED: potential private configuration or API credentials found in the Git index.')
            return 1
    print('PASS: no matching private configuration or API credentials found in the Git index.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
