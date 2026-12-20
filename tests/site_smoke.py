from __future__ import annotations

import http.server
import json
import socketserver
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "website"
OUT = ROOT / "listing"
EDGE_CANDIDATES = [
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def log_message(self, format, *args):
        pass


def find_edge() -> Path:
    for candidate in EDGE_CANDIDATES:
        if candidate.exists():
            return candidate
    raise RuntimeError("Microsoft Edge executable not found")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    handler = QuietHandler
    with socketserver.TCPServer(("127.0.0.1", 8876), handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        edge = find_edge()
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                executable_path=str(edge),
                headless=True,
                args=["--disable-gpu", "--no-first-run"],
            )
            for name, viewport in {
                "desktop": {"width": 1440, "height": 1000},
                "mobile": {"width": 390, "height": 844},
            }.items():
                context = browser.new_context(viewport=viewport, device_scale_factor=1)
                page = context.new_page()
                page.goto("http://127.0.0.1:8876/", wait_until="networkidle")
                page.wait_for_function(
                    "document.querySelector('#result-net-profit')?.textContent.includes('29.99')"
                )
                layout = page.evaluate(
                    """() => {
                    const rect = (selector) => {
                      const r = document.querySelector(selector).getBoundingClientRect();
                      return {left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width};
                    };
                    return {
                      innerWidth,
                      docScrollWidth: document.documentElement.scrollWidth,
                      bodyScrollWidth: document.body.scrollWidth,
                      headerAction: rect('#checkout-button'),
                      hero: rect('.hero-copy'),
                      lede: rect('.lede'),
                      calculator: rect('.calculator-shell'),
                      netProfit: document.querySelector('#result-net-profit').textContent,
                      status: document.querySelector('#status-pill').textContent,
                    };
                  }"""
                )
                assert layout["innerWidth"] == viewport["width"], layout
                assert layout["docScrollWidth"] <= layout["innerWidth"], layout
                assert layout["bodyScrollWidth"] <= layout["innerWidth"], layout
                assert layout["lede"]["right"] <= layout["innerWidth"], layout
                assert layout["calculator"]["right"] <= layout["innerWidth"], layout
                assert layout["netProfit"].endswith("29.99"), layout
                assert layout["status"] == "健康", layout
                page.screenshot(path=str(OUT / f"{name}.png"), full_page=False)
                (OUT / f"{name}-layout.json").write_text(
                    json.dumps(layout, ensure_ascii=False, indent=2), encoding="utf-8"
                )
                context.close()
            browser.close()
        server.shutdown()
        thread.join(timeout=2)
    print("site_smoke=passed")
    print(f"edge={edge}")


if __name__ == "__main__":
    main()
