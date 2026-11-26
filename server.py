import atexit
import http.server
import json
import os
import platform
import shutil
import signal
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

# Ensure UTF-8 output
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

PORT = 5500

WHISPER_PROMPTS = {
    'vi': (
        'Đáp án một, đáp án hai, đáp án ba, đáp án bốn, chọn 1, chọn 2, chọn 3, chọn 4, '
        'tiếp theo, câu tiếp, quay lại, lùi lại, câu trước, chuyển câu, cắm cờ, đánh dấu, '
        'nộp bài, chấm điểm, thi thử, trợ giúp.'
    ),
    'en': (
        'One, two, three, four, answer one, answer two, option two, option three, option four, '
        'next, next question, back, previous question, question 5, flag, bookmark, '
        'submit, start exam, help.'
    ),
    'ja': (
        '一、二、三、四、いち、に、さん、よん、一番、二番、三番、四番、'
        '次、次の問題、戻る、前の問題、問題5、フラグ、提出、採点、ヘルプ。'
    ),
    'auto': '',
}

STT_STATE = {
    'base_dir': None,
    'active_engine': None,  # 'macos-speech' | 'whisper.cpp'
    'active_model': None,   # 'apple-speech-sdk' | 'ggml-*.bin'
    'macos_app_path': None,
    'macos_port': None,
    'macos_pidfile': None,
    'macos_authorized': False,
    'whisper_proc': None,
    'whisper_port': None,
    'whisper_binary': None,
    'whisper_models': [],   # list of full paths
    'whisper_loaded_model': None,
    'error': None,
}


def get_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def find_macos_speech_app(base_dir):
    if platform.system() != 'Darwin':
        return None
    candidates = [
        os.environ.get('HOCLAIXE_SPEECH_APP', ''),
        os.path.join(base_dir, '.whisper', 'HoclaixeSpeech.app'),
        os.path.expanduser('~/.cache/hoclaixe-whisper/HoclaixeSpeech.app'),
    ]
    for p in candidates:
        exe = os.path.join(p, 'Contents', 'MacOS', 'hoclaixe-speech')
        if p and os.path.isdir(p) and os.path.isfile(exe):
            return p
    return None


def find_whisper_binary(base_dir):
    candidates = [
        os.environ.get('WHISPER_SERVER_BIN', ''),
        os.path.join(base_dir, '.whisper', 'whisper-server'),
        os.path.join(base_dir, '.whisper', 'whisper-server.exe'),
        os.path.expanduser('~/.cache/hoclaixe-whisper/whisper.cpp/build/bin/whisper-server'),
        shutil.which('whisper-server') or '',
    ]
    for path in candidates:
        if path and os.path.isfile(path) and os.access(path, os.X_OK):
            return path
    return None


def find_whisper_models(base_dir):
    env_model = os.environ.get('WHISPER_MODEL_PATH', '')
    model_dirs = [
        os.path.join(base_dir, '.whisper', 'models'),
        os.path.expanduser('~/.cache/hoclaixe-whisper/models'),
    ]
    preferred = [
        'ggml-large-v3-turbo-q5_0.bin',
        'ggml-large-v3-turbo.bin',
        'ggml-large-v3-q5_0.bin',
        'ggml-medium-q5_0.bin',
        'ggml-small-q5_1.bin',
        'ggml-small.bin',
    ]

    found = []
    seen = set()
    if env_model and os.path.isfile(env_model):
        found.append(env_model)
        seen.add(os.path.basename(env_model))

    for d in model_dirs:
        if not os.path.isdir(d):
            continue
        for name in preferred:
            p = os.path.join(d, name)
            if os.path.isfile(p) and name not in seen:
                found.append(p)
                seen.add(name)
        for entry in sorted(os.listdir(d)):
            if entry.startswith('ggml-') and entry.endswith('.bin') and entry not in seen:
                found.append(os.path.join(d, entry))
                seen.add(entry)
    return found


def stop_macos_speech():
    sport = STT_STATE.get('macos_port')
    pidfile = STT_STATE.get('macos_pidfile')
    if sport:
        try:
            req = urllib.request.Request(f'http://127.0.0.1:{sport}/shutdown', data=b'', method='POST')
            urllib.request.urlopen(req, timeout=1.0).read()
        except Exception:
            pass
    if pidfile and os.path.isfile(pidfile):
        try:
            with open(pidfile, 'r', encoding='utf-8') as f:
                pid = int(f.read().strip())
            os.kill(pid, signal.SIGTERM)
        except Exception:
            pass
        try:
            os.remove(pidfile)
        except Exception:
            pass
    STT_STATE['macos_port'] = None
    STT_STATE['macos_authorized'] = False


def start_macos_speech(base_dir):
    app_path = find_macos_speech_app(base_dir)
    STT_STATE['macos_app_path'] = app_path
    if not app_path:
        return False

    sport = get_free_port()
    pidfile = os.path.expanduser(f'~/.cache/hoclaixe-whisper/speech_{sport}.pid')
    try:
        if os.path.exists(pidfile):
            os.remove(pidfile)
        subprocess.run(
            ['open', '-n', '-a', app_path, '--args', '--port', str(sport), '--pidfile', pidfile],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except Exception as exc:
        STT_STATE['error'] = str(exc)
        return False

    STT_STATE['macos_port'] = sport
    STT_STATE['macos_pidfile'] = pidfile

    for _ in range(30):
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{sport}/health', timeout=1.0) as resp:
                data = json.loads(resp.read().decode('utf-8'))
                if data.get('ok'):
                    STT_STATE['macos_authorized'] = bool(data.get('authorized'))
                    return bool(data.get('authorized'))
        except Exception:
            time.sleep(0.15)
    return False


def stop_whisper_server():
    proc = STT_STATE.get('whisper_proc')
    if proc and proc.poll() is None:
        try:
            proc.terminate()
            proc.wait(timeout=3)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass
    STT_STATE['whisper_proc'] = None
    STT_STATE['whisper_port'] = None


def stop_all_stt():
    stop_macos_speech()
    stop_whisper_server()


def is_whisper_ready():
    proc = STT_STATE.get('whisper_proc')
    wport = STT_STATE.get('whisper_port')
    if not proc or proc.poll() is not None or not wport:
        return False
    try:
        req = urllib.request.Request(f'http://127.0.0.1:{wport}/', method='GET')
        with urllib.request.urlopen(req, timeout=1.5) as resp:
            return resp.status == 200
    except Exception:
        return False


def ensure_whisper_running(model_path):
    binary = STT_STATE.get('whisper_binary')
    if not binary or not model_path or not os.path.isfile(model_path):
        return False

    proc = STT_STATE.get('whisper_proc')
    wport = STT_STATE.get('whisper_port')
    if proc and proc.poll() is None and wport:
        if STT_STATE.get('whisper_loaded_model') == model_path:
            return True
        body, content_type = encode_multipart_form({'model': model_path}, [])
        req = urllib.request.Request(
            f'http://127.0.0.1:{wport}/load',
            data=body,
            headers={'Content-Type': content_type},
            method='POST',
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            resp.read()
        STT_STATE['whisper_loaded_model'] = model_path
        return True

    wport = get_free_port()
    threads = str(min(8, max(2, os.cpu_count() or 4)))
    cmd = [
        binary,
        '--host', '127.0.0.1',
        '--port', str(wport),
        '--model', model_path,
        '--threads', threads,
        '--language', 'auto',
        '--best-of', '1',
        '--audio-ctx', '384',
        '--no-timestamps',
        '--suppress-nst',
    ]

    log_dir = os.path.expanduser('~/.cache/hoclaixe-whisper')
    os.makedirs(log_dir, exist_ok=True)
    log_path = os.path.join(log_dir, 'whisper-server.log')
    log_file = open(log_path, 'w', encoding='utf-8')

    proc = subprocess.Popen(
        cmd,
        stdout=log_file,
        stderr=subprocess.STDOUT,
        cwd=os.path.dirname(binary),
    )
    STT_STATE['whisper_proc'] = proc
    STT_STATE['whisper_port'] = wport
    STT_STATE['whisper_loaded_model'] = model_path

    for _ in range(80):
        if is_whisper_ready():
            return True
        if proc.poll() is not None:
            return False
        time.sleep(0.2)
    return is_whisper_ready()


def init_stt(base_dir):
    STT_STATE['base_dir'] = base_dir
    STT_STATE['whisper_binary'] = find_whisper_binary(base_dir)
    STT_STATE['whisper_models'] = find_whisper_models(base_dir)
    atexit.register(stop_all_stt)

    if start_macos_speech(base_dir):
        STT_STATE['active_engine'] = 'macos-speech'
        STT_STATE['active_model'] = 'apple-speech-sdk'
        return True

    # Fallback to Whisper if macOS Speech SDK unavailable
    models = STT_STATE['whisper_models']
    if STT_STATE['whisper_binary'] and models:
        # Prefer small-q5_1 for fallback speed if present
        default_path = next((m for m in models if 'small' in os.path.basename(m)), models[0])
        if ensure_whisper_running(default_path):
            STT_STATE['active_engine'] = 'whisper.cpp'
            STT_STATE['active_model'] = os.path.basename(default_path)
            return True
    return False


def build_model_catalog():
    items = []
    if STT_STATE.get('macos_authorized'):
        items.append({
            'id': 'apple-speech-sdk',
            'engine': 'macos-speech',
            'label': '🍎 macOS Speech SDK (Nhanh & Chuẩn nhất)',
        })
    label_map = {
        'ggml-large-v3-turbo-q5_0.bin': '🎯 Whisper Large-v3-Turbo (Offline, chuẩn cao, chậm trên CPU)',
        'ggml-small-q5_1.bin': '⚡ Whisper Small Q5_1 (Offline ~1.2s)',
    }
    if STT_STATE.get('whisper_binary'):
        for m in STT_STATE.get('whisper_models', []):
            name = os.path.basename(m)
            items.append({
                'id': name,
                'engine': 'whisper.cpp',
                'label': label_map.get(name, f'🤖 Whisper ({name})'),
            })
    return items


def encode_multipart_form(fields, files):
    boundary = f'----HoclaixeBoundary{uuid.uuid4().hex}'
    parts = []
    for name, value in fields.items():
        parts.append(
            f'--{boundary}\r\n'
            f'Content-Disposition: form-data; name="{name}"\r\n\r\n'
            f'{value}\r\n'.encode('utf-8')
        )
    for name, filename, content_type, data in files:
        parts.append(
            f'--{boundary}\r\n'
            f'Content-Disposition: form-data; name="{name}"; filename="{filename}"\r\n'
            f'Content-Type: {content_type}\r\n\r\n'.encode('utf-8')
        )
        parts.append(data)
        parts.append(b'\r\n')
    parts.append(f'--{boundary}--\r\n'.encode('utf-8'))
    body = b''.join(parts)
    return body, f'multipart/form-data; boundary={boundary}'


class ThreadedHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

    def log_message(self, format, *args):
        if args and isinstance(args[0], str) and '/api/stt' in args[0]:
            return
        super().log_message(format, *args)

    def send_json(self, status_code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == '/api/stt/health':
            engine = STT_STATE.get('active_engine')
            ready = False
            if engine == 'macos-speech':
                ready = bool(STT_STATE.get('macos_authorized') and STT_STATE.get('macos_port'))
            elif engine == 'whisper.cpp':
                ready = is_whisper_ready()

            self.send_json(200, {
                'available': bool(engine),
                'ready': ready,
                'engine': engine or 'webspeech',
                'model': STT_STATE.get('active_model') or 'browser-native',
                'models': build_model_catalog(),
                'languages': ['auto', 'vi', 'en', 'ja'],
                'error': STT_STATE.get('error'),
            })
            return
        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == '/api/stt/model':
            self.handle_switch_model()
            return
        if parsed.path != '/api/stt':
            self.send_json(404, {'error': 'Not found'})
            return

        engine = STT_STATE.get('active_engine')
        if not engine:
            self.send_json(503, {'error': 'No local STT engine available'})
            return

        qs = urllib.parse.parse_qs(parsed.query)
        lang = (qs.get('lang', ['auto'])[0] or 'auto').lower()
        if lang not in ('auto', 'vi', 'en', 'ja'):
            lang = 'auto'

        try:
            content_len = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            content_len = 0

        if content_len <= 44 or content_len > 10 * 1024 * 1024:
            self.send_json(400, {'error': 'Invalid audio payload size'})
            return

        wav_bytes = self.rfile.read(content_len)

        if engine == 'macos-speech':
            sport = STT_STATE.get('macos_port')
            if not sport:
                self.send_json(503, {'error': 'macOS Speech helper unavailable'})
                return
            req = urllib.request.Request(
                f'http://127.0.0.1:{sport}/transcribe?lang={lang}',
                data=wav_bytes,
                headers={'Content-Type': 'audio/wav'},
                method='POST',
            )
            try:
                with urllib.request.urlopen(req, timeout=15) as resp:
                    data = json.loads(resp.read().decode('utf-8'))
                self.send_json(200, {
                    'text': (data.get('text') or '').strip(),
                    'alternatives': data.get('alternatives') or [],
                    'language': data.get('language') or lang,
                    'confidence': data.get('confidence', 0.0),
                    'model': 'apple-speech-sdk',
                    'engine': 'macos-speech',
                })
            except Exception as exc:
                self.send_json(502, {'error': str(exc)})
            return

        # Whisper.cpp engine
        wport = STT_STATE.get('whisper_port')
        if not wport or not is_whisper_ready():
            self.send_json(503, {'error': 'Whisper server unavailable'})
            return

        fields = {
            'language': lang,
            'response_format': 'json',
            'temperature': '0.0',
            'temperature_inc': '0.0',
            'no_fallback': 'true',
            'no_timestamps': 'true',
            'suppress_nst': 'true',
            'no_speech_thold': '0.6',
            'audio_ctx': '384',
        }
        prompt = WHISPER_PROMPTS.get(lang, '')
        if prompt:
            fields['prompt'] = prompt

        body, content_type = encode_multipart_form(
            fields,
            [('file', 'command.wav', 'audio/wav', wav_bytes)],
        )
        req = urllib.request.Request(
            f'http://127.0.0.1:{wport}/inference',
            data=body,
            headers={'Content-Type': content_type},
            method='POST',
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                resp_data = json.loads(resp.read().decode('utf-8'))
            text = (resp_data.get('text') or '').strip()
            self.send_json(200, {
                'text': text,
                'alternatives': [text] if text else [],
                'language': lang,
                'model': STT_STATE.get('active_model'),
                'engine': 'whisper.cpp',
            })
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode('utf-8', errors='replace')
            self.send_json(exc.code, {'error': err_body})
        except Exception as exc:
            self.send_json(502, {'error': str(exc)})

    def handle_switch_model(self):
        try:
            content_len = int(self.headers.get('Content-Length', '0'))
            raw = self.rfile.read(content_len) if content_len > 0 else b'{}'
            payload = json.loads(raw.decode('utf-8'))
        except Exception:
            self.send_json(400, {'error': 'Invalid JSON payload'})
            return

        target = payload.get('model', '')
        if target == 'apple-speech-sdk':
            if not STT_STATE.get('macos_authorized'):
                self.send_json(400, {'error': 'macOS Speech SDK unavailable'})
                return
            STT_STATE['active_engine'] = 'macos-speech'
            STT_STATE['active_model'] = 'apple-speech-sdk'
            self.send_json(200, {'ok': True, 'engine': 'macos-speech', 'model': 'apple-speech-sdk'})
            return

        target_path = None
        for m in STT_STATE.get('whisper_models', []):
            if os.path.basename(m) == target:
                target_path = m
                break

        if not target_path:
            self.send_json(404, {'error': 'Model not found'})
            return

        try:
            ok = ensure_whisper_running(target_path)
            if not ok:
                self.send_json(500, {'error': 'Failed to load Whisper model'})
                return
            STT_STATE['active_engine'] = 'whisper.cpp'
            STT_STATE['active_model'] = os.path.basename(target_path)
            self.send_json(200, {
                'ok': True,
                'engine': 'whisper.cpp',
                'model': STT_STATE['active_model'],
            })
        except Exception as exc:
            self.send_json(502, {'error': str(exc)})


def run_server():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(base_dir)

    stt_ok = init_stt(base_dir)

    current_port = PORT
    httpd = None
    for _ in range(10):
        try:
            httpd = ThreadedHTTPServer(('', current_port), Handler)
            break
        except OSError:
            current_port += 1

    if not httpd:
        print('Khong the mo cong mang tu 5500 den 5510.')
        stop_all_stt()
        return

    url = f'http://localhost:{current_port}'
    print('=' * 65)
    print('  ỨNG DỤNG ÔN THI SÁT HẠCH LÁI XE B1 - 600 CÂU HỎI MỚI NHẤT')
    print('=' * 65)
    print(f'  Đang chạy máy chủ cục bộ tại: {url}')
    if stt_ok:
        print(f'  AI Giọng nói: {STT_STATE["active_engine"]} ({STT_STATE["active_model"]})')
    else:
        print('  AI Giọng nói: Dùng Web Speech API của trình duyệt (Fallback)')
    print('  Nhấn Ctrl + C để dừng máy chủ.')
    print('=' * 65)

    if os.environ.get('NO_BROWSER') != '1':
        import webbrowser
        webbrowser.open(url)

    def handle_sigterm(_signum, _frame):
        stop_all_stt()
        sys.exit(0)

    signal.signal(signal.SIGTERM, handle_sigterm)

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print('\nĐã dừng máy chủ. Chúc bạn ôn tập tốt và thi đỗ bằng lái xe!')
    finally:
        stop_all_stt()
        httpd.server_close()


if __name__ == '__main__':
    run_server()
