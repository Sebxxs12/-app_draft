"""Módulo aislado para leer el draft del cliente de LoL (LCU).

Solo lectura: consulta GET /lol-champ-select/v1/session.
No escribe en el cliente, no lee memoria y descarta cualquier nombre o ID de jugador.
"""

from __future__ import annotations

import base64
import json
import os
import ssl
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

POSITION_MAP = {
    "top": "top",
    "jungle": "jungle",
    "middle": "mid",
    "bottom": "adc",
    "utility": "support",
}

LANE_ORDER = ["top", "jungle", "mid", "adc", "support"]

DEFAULT_LOCKFILE_PATHS = [
    Path(r"C:\Riot Games\League of Legends\lockfile"),
    Path(r"D:\Riot Games\League of Legends\lockfile"),
    Path(r"C:\Program Files\Riot Games\League of Legends\lockfile"),
]


def parse_lockfile(content: str) -> dict[str, str]:
    """Parsea el archivo lockfile del cliente (proceso:pid:puerto:clave:protocolo)."""
    parts = content.strip().split(":")
    if len(parts) != 5:
        raise ValueError("Formato de lockfile inválido")
    process, pid, port, password, protocol = parts
    return {
        "process": process,
        "pid": pid,
        "port": port,
        "password": password,
        "protocol": protocol,
    }


def find_lockfile(custom_path: str | None = None) -> Path | None:
    if custom_path:
        p = Path(custom_path)
        return p if p.is_file() else None
    env_path = os.environ.get("LOL_LOCKFILE")
    if env_path:
        p = Path(env_path)
        if p.is_file():
            return p
    for candidate in DEFAULT_LOCKFILE_PATHS:
        if candidate.is_file():
            return candidate
    return None


def _place_team(members: list[dict[str, Any]]) -> list[int | None]:
    """Ordena los 5 campeones de un equipo según posición asignada si existe."""
    slots: list[int | None] = [None] * 5
    unassigned: list[int] = []
    for member in members:
        champ_id = int(member.get("championId") or 0)
        if champ_id <= 0:
            continue
        pos = POSITION_MAP.get(str(member.get("assignedPosition", "")).lower())
        if pos and slots[LANE_ORDER.index(pos)] is None:
            slots[LANE_ORDER.index(pos)] = champ_id
        else:
            unassigned.append(champ_id)
    for champ_id in unassigned:
        for i in range(5):
            if slots[i] is None:
                slots[i] = champ_id
                break
    return slots


def sanitize_session(session: dict[str, Any] | None) -> dict[str, Any]:
    """Extrae únicamente campeones, bans y tu rol. Nunca incluye nombres de jugadores."""
    if not session or not isinstance(session, dict):
        return {
            "inChampSelect": False,
            "ally": [None] * 5,
            "enemy": [None] * 5,
            "bans": [None] * 10,
            "myRole": None,
        }

    my_team = session.get("myTeam") or []
    their_team = session.get("theirTeam") or []
    local_cell = session.get("localPlayerCellId")

    my_role = None
    for member in my_team:
        if member.get("cellId") == local_cell:
            my_role = POSITION_MAP.get(str(member.get("assignedPosition", "")).lower())
            break

    raw_bans: list[int] = []
    bans_obj = session.get("bans") or {}
    for key in ("myTeamBans", "theirTeamBans"):
        for cid in bans_obj.get(key) or []:
            if isinstance(cid, int) and cid > 0 and cid not in raw_bans:
                raw_bans.append(cid)

    # También revisa acciones completadas de ban por si bans.* está vacío
    for group in session.get("actions") or []:
        if not isinstance(group, list):
            continue
        for action in group:
            if (
                isinstance(action, dict)
                and action.get("type") == "ban"
                and action.get("completed")
            ):
                cid = int(action.get("championId") or 0)
                if cid > 0 and cid not in raw_bans:
                    raw_bans.append(cid)

    bans: list[int | None] = [raw_bans[i] if i < len(raw_bans) else None for i in range(10)]

    return {
        "inChampSelect": True,
        "ally": _place_team(my_team),
        "enemy": _place_team(their_team),
        "bans": bans,
        "myRole": my_role,
    }


def read_champ_select(lockfile_path: str | None = None, timeout: float = 2.0) -> dict[str, Any]:
    """Lee la sesión actual de selección de campeones desde el cliente local."""
    path = find_lockfile(lockfile_path)
    if not path:
        return sanitize_session(None)
    info = parse_lockfile(path.read_text(encoding="utf-8"))
    url = f"{info['protocol']}://127.0.0.1:{info['port']}/lol-champ-select/v1/session"
    token = base64.b64encode(f"riot:{info['password']}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(url, headers={"Authorization": f"Basic {token}"})
    # El cliente local de LoL usa un certificado autofirmado en 127.0.0.1.
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=timeout) as resp:
            if resp.status != 200:
                return sanitize_session(None)
            data = json.loads(resp.read().decode("utf-8"))
            return sanitize_session(data)
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, ValueError):
        return sanitize_session(None)
