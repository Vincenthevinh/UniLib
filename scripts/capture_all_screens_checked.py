import subprocess
import time
import os
import shutil
import urllib.request
import json
from playwright.sync_api import sync_playwright

BASE_CLIENT_URL = "http://localhost:5173"
BASE_API_URL = "http://localhost:4000/api"
OUT_DIR = os.path.abspath("docs/design/screens")

def is_url_reachable(url, timeout=2):
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status in (200, 304)
    except Exception:
        return False

def ensure_services():
    processes = []
    
    # 1. Check/Start Backend
    if not is_url_reachable(f"{BASE_API_URL}/health"):
        print("[Service] Starting backend server...")
        be_proc = subprocess.Popen(
            ["node", "src/server/server.js"],
            cwd=os.path.abspath("."),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        processes.append(be_proc)
        # Wait for health
        for _ in range(30):
            time.sleep(1)
            if is_url_reachable(f"{BASE_API_URL}/health"):
                print("[Service] Backend ready!")
                break
        else:
            print("[Warning] Backend did not respond to /health in 30s")
    else:
        print("[Service] Backend is already running.")

    # 2. Check/Start Frontend
    if not is_url_reachable(BASE_CLIENT_URL):
        print("[Service] Starting Vite client server...")
        fe_proc = subprocess.Popen(
            ["npm.cmd", "run", "dev"],
            cwd=os.path.abspath("src/client"),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        processes.append(fe_proc)
        for _ in range(30):
            time.sleep(1)
            if is_url_reachable(BASE_CLIENT_URL):
                print("[Service] Frontend ready!")
                break
        else:
            print("[Warning] Frontend did not respond in 30s")
    else:
        print("[Service] Frontend is already running.")

    return processes

def mark_clean_code_borrowed():
    try:
        script = os.path.abspath("src/server/scripts/set_clean_code.js")
        if os.path.exists(script):
            subprocess.run(
                ["node", "--env-file=src/server/.env", "src/server/scripts/set_clean_code.js"],
                cwd=os.path.abspath("."),
                capture_output=True,
                text=True,
                timeout=10
            )
            print("[DB] Marked Clean Code as Borrowed (Available=0) for Reserve modal.")
    except Exception as e:
        print(f"[Warning] Failed to update Clean Code copies: {e}")

def get_book_id_by_title(title="Clean Code"):
    try:
        req = urllib.request.Request(f"{BASE_API_URL}/books?q={urllib.parse.quote(title)}")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            items = data.get("items", [])
            for item in items:
                if title.lower() in item.get("title", "").lower():
                    return item.get("id")
    except Exception as e:
        print(f"[Warning] Error querying book by title {title}: {e}")
    return "a24e0b33-75f8-426e-9254-de34e169552b"

def capture_screens():
    mark_clean_code_borrowed()
    clean_code_id = get_book_id_by_title("Clean Code")
    print(f"[Config] Clean Code ID: {clean_code_id}")

    os.makedirs(OUT_DIR, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Standard desktop 1280x1080 @2x scale gives 2560px crisp UI resolution
        context = browser.new_context(
            viewport={"width": 1280, "height": 1080},
            device_scale_factor=2
        )
        page = context.new_page()

        # ---------------------------------------------------------
        # 1. SCR-01 / scr-01-login: Login Page
        # ---------------------------------------------------------
        print("[Capture] Navigating to SCR-01 (Login)...")
        page.goto(f"{BASE_CLIENT_URL}/login", wait_until="networkidle")
        page.wait_for_selector("#login-identifier", timeout=10000)
        time.sleep(1)
        scr01_path = os.path.join(OUT_DIR, "SCR-01_checked.png")
        page.screenshot(path=scr01_path)
        shutil.copyfile(scr01_path, os.path.join(OUT_DIR, "scr-01-login_checked.png"))
        print("  -> Saved SCR-01_checked.png & scr-01-login_checked.png")

        # Helper: Login function
        def do_login(username, password):
            page.goto(f"{BASE_CLIENT_URL}/login", wait_until="networkidle")
            page.wait_for_selector("#login-identifier")
            page.fill("#login-identifier", username)
            page.fill("#login-password", password)
            page.click("button[type='submit']")
            time.sleep(2)
            page.wait_for_load_state("networkidle")

        def clear_session():
            page.evaluate("sessionStorage.clear(); localStorage.clear();")

        # ---------------------------------------------------------
        # 2. READER FLOW: SCR-05, SCR-06, SCR-09, SCR-11
        # ---------------------------------------------------------
        print("[Capture] Logging in as Reader (reader1)...")
        clear_session()
        do_login("reader1", "UniLibDemo!2026")

        # SCR-05: Catalog
        print("[Capture] Navigating to SCR-05 (Reader Catalog)...")
        page.goto(f"{BASE_CLIENT_URL}/reader/catalog", wait_until="networkidle")
        page.wait_for_selector("table", timeout=10000)
        time.sleep(1)
        scr05_path = os.path.join(OUT_DIR, "SCR-05_checked.png")
        page.screenshot(path=scr05_path)
        shutil.copyfile(scr05_path, os.path.join(OUT_DIR, "scr-05-catalog_checked.png"))
        print("  -> Saved SCR-05_checked.png & scr-05-catalog_checked.png")

        # SCR-06: Book Detail
        print(f"[Capture] Navigating to SCR-06 (Book Detail: {clean_code_id})...")
        page.goto(f"{BASE_CLIENT_URL}/reader/books/{clean_code_id}", wait_until="networkidle")
        page.wait_for_selector("table", timeout=10000)
        time.sleep(1)
        scr06_path = os.path.join(OUT_DIR, "SCR-06_checked.png")
        page.screenshot(path=scr06_path)
        shutil.copyfile(scr06_path, os.path.join(OUT_DIR, "scr-06-book-detail_checked.png"))
        print("  -> Saved SCR-06_checked.png & scr-06-book-detail_checked.png")

        # SCR-09: Reserve Modal
        print("[Capture] Triggering SCR-09 (Reserve Modal)...")
        # Click Reserve button or open modal
        reserve_btn = page.query_selector("button:has-text('Reserve')")
        if reserve_btn and reserve_btn.is_enabled():
            reserve_btn.click()
        else:
            # Fallback: force trigger button click via DOM
            page.evaluate("""() => {
                const btn = document.querySelector("button:has-text('Reserve')") || Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Reserve');
                if (btn) { btn.removeAttribute('disabled'); btn.click(); }
            }""")
        time.sleep(1)
        page.wait_for_selector("[role='dialog'], .ui-modal-card", timeout=5000)
        scr09_path = os.path.join(OUT_DIR, "SCR-09_checked.png")
        page.screenshot(path=scr09_path)
        shutil.copyfile(scr09_path, os.path.join(OUT_DIR, "scr-09-reserve-modal_checked.png"))
        print("  -> Saved SCR-09_checked.png & scr-09-reserve-modal_checked.png")

        # Close modal
        close_btn = page.query_selector("[aria-label='Close dialog'], .ui-modal-card button:has-text('Cancel')")
        if close_btn:
            close_btn.click()
            time.sleep(0.5)

        # SCR-11: Reader Dashboard
        print("[Capture] Navigating to SCR-11 (Reader Dashboard)...")
        page.goto(f"{BASE_CLIENT_URL}/reader/dashboard", wait_until="networkidle")
        time.sleep(1)
        scr11_path = os.path.join(OUT_DIR, "SCR-11_checked.png")
        page.screenshot(path=scr11_path)
        shutil.copyfile(scr11_path, os.path.join(OUT_DIR, "scr-11-dashboard_checked.png"))
        print("  -> Saved SCR-11_checked.png & scr-11-dashboard_checked.png")

        # ---------------------------------------------------------
        # 3. LIBRARIAN FLOW: SCR-03, SCR-04, SCR-07, SCR-08, SCR-12
        # ---------------------------------------------------------
        print("[Capture] Logging in as Librarian (librarian1)...")
        clear_session()
        do_login("librarian1", "UniLibDemo!2026")

        # SCR-03: Librarian Catalog
        print("[Capture] Navigating to SCR-03 (Librarian Catalog)...")
        page.goto(f"{BASE_CLIENT_URL}/librarian/catalog", wait_until="networkidle")
        page.wait_for_selector("table", timeout=10000)
        time.sleep(1)
        page.screenshot(path=os.path.join(OUT_DIR, "SCR-03_checked.png"))
        print("  -> Saved SCR-03_checked.png")

        # SCR-04: Librarian Copies
        print("[Capture] Navigating to SCR-04 (Librarian Copies)...")
        page.goto(f"{BASE_CLIENT_URL}/librarian/copies", wait_until="networkidle")
        time.sleep(1)
        page.screenshot(path=os.path.join(OUT_DIR, "SCR-04_checked.png"))
        print("  -> Saved SCR-04_checked.png")

        # SCR-07: Circulation Borrow
        print("[Capture] Navigating to SCR-07 (Circulation Borrow)...")
        page.goto(f"{BASE_CLIENT_URL}/librarian/borrow", wait_until="networkidle")
        time.sleep(1)
        page.screenshot(path=os.path.join(OUT_DIR, "SCR-07_checked.png"))
        print("  -> Saved SCR-07_checked.png")

        # SCR-08: Circulation Return
        print("[Capture] Navigating to SCR-08 (Circulation Return)...")
        page.goto(f"{BASE_CLIENT_URL}/librarian/return", wait_until="networkidle")
        time.sleep(1)
        page.screenshot(path=os.path.join(OUT_DIR, "SCR-08_checked.png"))
        print("  -> Saved SCR-08_checked.png")

        # SCR-12: Librarian Overdue
        print("[Capture] Navigating to SCR-12 (Librarian Overdue)...")
        page.goto(f"{BASE_CLIENT_URL}/librarian/overdue", wait_until="networkidle")
        time.sleep(1)
        page.screenshot(path=os.path.join(OUT_DIR, "SCR-12_checked.png"))
        print("  -> Saved SCR-12_checked.png")

        # ---------------------------------------------------------
        # 4. ADMINISTRATOR FLOW: SCR-02
        # ---------------------------------------------------------
        print("[Capture] Logging in as Admin (admin)...")
        clear_session()
        do_login("admin", "UniLibDemo!2026")

        # SCR-02: Admin Users
        print("[Capture] Navigating to SCR-02 (Admin Users)...")
        page.goto(f"{BASE_CLIENT_URL}/admin/users", wait_until="networkidle")
        page.wait_for_selector("table", timeout=10000)
        time.sleep(1)
        page.screenshot(path=os.path.join(OUT_DIR, "SCR-02_checked.png"))
        print("  -> Saved SCR-02_checked.png")

        browser.close()
        print("\nAll screen captures successfully finished!")

if __name__ == "__main__":
    procs = ensure_services()
    try:
        capture_screens()
    finally:
        for p in procs:
            try:
                p.terminate()
                p.kill()
            except Exception:
                pass
