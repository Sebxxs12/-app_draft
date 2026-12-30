import json
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from lcu import parse_lockfile, sanitize_session  # noqa: E402
from server import create_server  # noqa: E402
from simulator import DraftSimulator  # noqa: E402


class TestLCU(unittest.TestCase):
    def test_parse_lockfile(self):
        info = parse_lockfile("LeagueClient:1234:54321:secretpass:https")
        self.assertEqual(info["port"], "54321")
        self.assertEqual(info["password"], "secretpass")
        self.assertEqual(info["protocol"], "https")

    def test_parse_lockfile_invalid(self):
        with self.assertRaises(ValueError):
            parse_lockfile("invalido")

    def test_sanitize_strips_player_names(self):
        raw = {
            "localPlayerCellId": 1,
            "myTeam": [
                {
                    "cellId": 1,
                    "assignedPosition": "jungle",
                    "championId": 887,
                    "summonerId": 999999,
                    "puuid": "secret-puuid",
                    "gameName": "JugadorSecreto",
                    "tagLine": "LAN",
                }
            ],
            "theirTeam": [
                {
                    "cellId": 5,
                    "assignedPosition": "top",
                    "championId": 54,
                    "gameName": "RivalOculto",
                }
            ],
            "bans": {"myTeamBans": [238], "theirTeamBans": [141]},
        }
        clean = sanitize_session(raw)
        serialized = json.dumps(clean)
        self.assertNotIn("JugadorSecreto", serialized)
        self.assertNotIn("RivalOculto", serialized)
        self.assertNotIn("secret-puuid", serialized)
        self.assertTrue(clean["inChampSelect"])
        self.assertEqual(clean["myRole"], "jungle")
        self.assertEqual(clean["ally"][1], 887)
        self.assertEqual(clean["enemy"][0], 54)
        self.assertEqual(clean["bans"][:2], [238, 141])

    def test_sanitize_none(self):
        clean = sanitize_session(None)
        self.assertFalse(clean["inChampSelect"])
        self.assertEqual(clean["ally"], [None] * 5)


class TestServerAndSimulator(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        Path(self.tmp.name, "index.html").write_text("<h1>OK</h1>", encoding="utf-8")
        self.sim = DraftSimulator(step_seconds=60.0)
        self.server = create_server(
            "127.0.0.1", 0, Path(self.tmp.name), "123456", self.sim.current, "simulator"
        )
        self.port = self.server.server_address[1]
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.tmp.cleanup()

    def test_health_and_static(self):
        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/api/health") as r:
            self.assertEqual(json.loads(r.read())["mode"], "simulator")
        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/index.html") as r:
            self.assertIn("<h1>OK</h1>", r.read().decode("utf-8"))

    def test_draft_requires_code(self):
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(f"http://127.0.0.1:{self.port}/api/draft")
        self.assertEqual(ctx.exception.code, 401)

    def test_draft_with_valid_code(self):
        req = urllib.request.Request(
            f"http://127.0.0.1:{self.port}/api/draft",
            headers={"X-Bridge-Code": "123456"},
        )
        with urllib.request.urlopen(req) as r:
            data = json.loads(r.read())
            self.assertTrue(data["inChampSelect"])
            self.assertEqual(data["myRole"], "jungle")


if __name__ == "__main__":
    unittest.main()
