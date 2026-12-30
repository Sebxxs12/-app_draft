"""Servidor web local para el puente del PC (Fase 4).

Sirve la app compilada (dist/) en tu red Wi-Fi local y expone GET /api/draft
protegido con un código de acceso. Solo lectura; nunca modifica el cliente de LoL.

Uso:
  python bridge/server.py              # lee el cliente real de LoL
  python bridge/server.py --simulate   # modo simulador (sin abrir el juego)
"""

from __future__ import annotations

import argparse
import hmac
import json
import secrets
import socket
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Callable
from urllib.parse import parse_qs, urlparse

# Permite importar módulos hermanos al ejecutar `python bridge/server.py`
sys.path.insert(0, str(Path(__file__).resolve().parent))

from lcu import read_champ_select  # noqa: E402
from simulator import DraftSimulator  # noqa: E402


def local_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def make_handler(
    dist_dir: Path,
    access_code: str,
    get_draft: Callable[[], dict],
    mode: str,
):
    class BridgeHandler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(dist_dir), **kwargs)

        def log_message(self, format: str, *args) -> None:  # noqa: A002
            # Evita ruido excesivo en consola por polling
            return

        def _send_json(self, status: int, payload: dict) -> None:
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _authorized(self, query: dict[str, list[str]]) -> bool:
            given = self.headers.get("X-Bridge-Code") or (query.get("code") or [""])[0]
            return hmac.compare_digest(given, access_code)

        def do_GET(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            query = parse_qs(parsed.query)

            if parsed.path == "/api/health":
                self._send_json(200, {"ok": True, "mode": mode})
                return

            if parsed.path == "/api/draft":
                if not self._authorized(query):
                    self._send_json(401, {"error": "Código de acceso inválido"})
                    return
                self._send_json(200, get_draft())
                return

            super().do_GET()

    return BridgeHandler


def create_server(
    host: str,
    port: int,
    dist_dir: Path,
    access_code: str,
    get_draft: Callable[[], dict],
    mode: str,
) -> ThreadingHTTPServer:
    handler = make_handler(dist_dir, access_code, get_draft, mode)
    return ThreadingHTTPServer((host, port), handler)


def main() -> None:
    parser = argparse.ArgumentParser(description="Puente local de draft para LoL")
    parser.add_argument("--host", default="0.0.0.0", help="Dirección de escucha (por defecto 0.0.0.0)")
    parser.add_argument("--port", type=int, default=8765, help="Puerto HTTP local (por defecto 8765)")
    parser.add_argument("--code", default="", help="Código de acceso (si se omite, se genera uno de 6 dígitos)")
    parser.add_argument("--simulate", action="store_true", help="Usa el simulador en vez del cliente real")
    parser.add_argument("--lockfile", default=None, help="Ruta manual al lockfile de LoL")
    parser.add_argument("--dist", default=str(Path(__file__).resolve().parent.parent / "dist"))
    args = parser.parse_args()

    dist_dir = Path(args.dist)
    if not dist_dir.is_dir():
        print(f"No existe {dist_dir}. Ejecuta primero `npm run build`.")
        sys.exit(1)

    code = args.code.strip() or f"{secrets.randbelow(1_000_000):06d}"
    if args.simulate:
        sim = DraftSimulator()
        get_draft = sim.current
        mode = "simulator"
    else:
        get_draft = lambda: read_champ_select(args.lockfile)  # noqa: E731
        mode = "lcu"

    server = create_server(args.host, args.port, dist_dir, code, get_draft, mode)
    ip = local_ip()
    print(f"Puente iniciado en modo: {mode}")
    print(f"Código de acceso: {code}")
    print(f"Abre en tu iPhone (mismo Wi-Fi): http://{ip}:{args.port}/?code={code}")
    print("Presiona Ctrl+C para detener.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nPuente detenido.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
