"""Simulador de selección de campeones para probar el puente sin abrir LoL."""

from __future__ import annotations

import time
from typing import Any

from lcu import sanitize_session

# IDs numéricos reales de Data Dragon:
# 122 Darius, 238 Zed, 222 Jinx, 89 Leona, 887 Gwen,
# 54 Malphite, 134 Syndra, 22 Ashe, 16 Soraka, 141 Kayn, 99 Lux, 25 Morgana
SIMULATED_STEPS: list[dict[str, Any]] = [
    {
        "localPlayerCellId": 1,
        "myTeam": [{"cellId": 1, "assignedPosition": "jungle", "championId": 0}],
        "theirTeam": [],
        "bans": {"myTeamBans": [238, 122], "theirTeamBans": [141, 99]},
    },
    {
        "localPlayerCellId": 1,
        "myTeam": [
            {"cellId": 0, "assignedPosition": "top", "championId": 122},
            {"cellId": 1, "assignedPosition": "jungle", "championId": 0},
            {"cellId": 2, "assignedPosition": "middle", "championId": 238},
        ],
        "theirTeam": [
            {"cellId": 5, "assignedPosition": "top", "championId": 54},
            {"cellId": 9, "assignedPosition": "utility", "championId": 89},
        ],
        "bans": {"myTeamBans": [238, 16], "theirTeamBans": [141, 25]},
    },
    {
        "localPlayerCellId": 1,
        "myTeam": [
            {"cellId": 0, "assignedPosition": "top", "championId": 122},
            {"cellId": 1, "assignedPosition": "jungle", "championId": 887},
            {"cellId": 2, "assignedPosition": "middle", "championId": 238},
            {"cellId": 3, "assignedPosition": "bottom", "championId": 222},
            {"cellId": 4, "assignedPosition": "utility", "championId": 89},
        ],
        "theirTeam": [
            {"cellId": 5, "assignedPosition": "top", "championId": 54},
            {"cellId": 6, "assignedPosition": "jungle", "championId": 141},
            {"cellId": 7, "assignedPosition": "middle", "championId": 134},
            {"cellId": 8, "assignedPosition": "bottom", "championId": 22},
            {"cellId": 9, "assignedPosition": "utility", "championId": 16},
        ],
        "bans": {"myTeamBans": [99, 25], "theirTeamBans": [11, 82]},
    },
]


class DraftSimulator:
    """Avanza por los pasos del draft cada `step_seconds` segundos."""

    def __init__(self, step_seconds: float = 8.0) -> None:
        self.step_seconds = max(1.0, step_seconds)
        self.started_at = time.monotonic()

    def current(self) -> dict[str, Any]:
        elapsed = time.monotonic() - self.started_at
        idx = int(elapsed // self.step_seconds) % len(SIMULATED_STEPS)
        return sanitize_session(SIMULATED_STEPS[idx])
