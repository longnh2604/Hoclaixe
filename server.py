import http.server
import webbrowser
import os
import sys

# Ensure UTF-8 output
sys.stdout.reconfigure(encoding='utf-8')

PORT = 5500

class ThreadedHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Disable cache for local development
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

def run_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Try finding an open port starting from PORT
    current_port = PORT
    httpd = None
    for attempt in range(10):
        try:
            httpd = ThreadedHTTPServer(("", current_port), Handler)
            break
        except OSError:
            current_port += 1

    if not httpd:
        print("Khong the mo cong mang tu 5500 den 5510.")
        return

    url = f"http://localhost:{current_port}"
    print("=" * 65)
    print("  ỨNG DỤNG ÔN THI SÁT HẠCH LÁI XE B1 - 600 CÂU HỎI MỚI NHẤT")
    print("=" * 65)
    print(f"  Đang chạy máy chủ cục bộ tại: {url}")
    print("  Trình duyệt web sẽ tự động mở trong giây lát...")
    print("  Nhấn Ctrl + C để dừng máy chủ.")
    print("=" * 65)

    webbrowser.open(url)

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nĐã dừng máy chủ. Chúc bạn ôn tập tốt và thi đỗ bằng lái xe!")
        httpd.server_close()

if __name__ == '__main__':
    run_server()
