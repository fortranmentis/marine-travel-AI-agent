"""Exercise the traveler UI with real storage and an isolated synthetic server."""
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

from playwright.sync_api import expect, sync_playwright


def browser_check(base, date):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('BADAGYEOL_BROWSER_PATH'))
        page = browser.new_page(viewport={'width': 1280, 'height': 900})
        graph_requests = []
        errors = []
        page.on('request', lambda request: graph_requests.append(request.url) if 'cytoscape.min.js' in request.url else None)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base + '/') else route.abort())
        page.goto(base, wait_until='networkidle')
        assert not graph_requests
        page.locator('[name=start_date]').fill(date)
        page.locator('[name=days]').select_option('1')
        page.locator('[name=transport]').select_option('walk')
        page.locator('[name=visits_per_day]').select_option('3')
        page.locator('[name=activity]').select_option('none')
        page.locator('#rules').click()
        page.get_by_role('button', name='대중교통 허용 후 다시 검토').click(timeout=15000)
        expect(page.locator('#status')).to_contain_text('초안을 만들었습니다', timeout=15000)
        expect(page.locator('#result-graph canvas').first).to_be_visible(timeout=15000)
        assert len(graph_requests) == 1
        ticket = "JSON.parse(sessionStorage.getItem('marine-journey-v09'))?.id"
        original = page.evaluate(ticket)
        assert original

        page.route('**/api/chat/stream', lambda route: route.fulfill(
            status=503, json={'detail': '검증용 일시 장애'}))
        page.locator('#chat-input').fill('장애 복구 확인')
        page.locator('#chat-form button').click()
        expect(page.locator('#status')).to_contain_text('검증용 일시 장애')
        assert page.evaluate(ticket) == original
        page.unroute('**/api/chat/stream')
        page.reload(wait_until='networkidle')
        expect(page.locator('#empty')).to_be_hidden()
        assert page.evaluate(ticket) == original

        page.locator('#chat-input').fill('ask-only')
        page.locator('#chat-form button').click()
        expect(page.locator('#status')).to_contain_text('기존 일정이 유지됩니다')
        assert page.evaluate(ticket) == original

        page.locator('#chat-input').fill('검증용 수정 일정')
        page.locator('#chat-form button').click()
        expect(page.locator('#status')).to_contain_text('초안을 만들었습니다')
        updated = page.evaluate(ticket)
        assert updated and updated != original
        page.reload(wait_until='networkidle')
        expect(page.locator('#plan')).to_contain_text('관광·체험 1 / 요청 1곳')
        assert page.evaluate(ticket) == updated
        assert not errors, errors
        browser.close()


def main():
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', 0))
        port = probe.getsockname()[1]
    base = f'http://127.0.0.1:{port}'
    root = Path(__file__).resolve().parents[2]
    with tempfile.TemporaryDirectory(prefix='badagyeol-browser-') as data:
        server = subprocess.Popen([sys.executable, '-m', 'scripts.serve_graph_scenario',
                                   '--port', str(port), '--data-dir', data], cwd=root)
        try:
            for _ in range(100):
                if server.poll() is not None:
                    raise RuntimeError('Synthetic server exited before readiness')
                try:
                    with urllib.request.urlopen(base + '/api/regions', timeout=1) as response:
                        today = json.load(response)['date']
                    break
                except (TimeoutError, urllib.error.URLError):
                    time.sleep(.2)
            else:
                raise RuntimeError('Synthetic server did not become ready')
            from datetime import date, timedelta
            browser_check(base, (date.fromisoformat(today) + timedelta(days=1)).isoformat())
            print('Browser check passed: graph loading, chat failure, follow-up and updated recovery')
        finally:
            server.terminate()
            server.wait(timeout=10)


if __name__ == '__main__':
    main()
