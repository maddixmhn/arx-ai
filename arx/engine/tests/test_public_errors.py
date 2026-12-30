import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from arx.tools import market, iptv, research
from arx.core.orchestrator import Orchestrator


class PublicErrors(unittest.TestCase):
    def test_draft_replaces_link_without_writing_its_target(self):
        with tempfile.TemporaryDirectory() as root:
            drafts = Path(root) / "drafts"
            drafts.mkdir()
            target = Path(root) / "outside"
            target.write_text("unchanged")
            link = drafts / "sample.md"
            link.symlink_to(target)
            with patch.object(research, "DRAFTS", drafts), patch.object(research, "vet_candidates"):
                research.research_draft_skill({"name": "sample", "confirm_draft": True})
            self.assertEqual(target.read_text(), "unchanged")
            self.assertIn("name: sample", link.read_text())

    def test_remote_failures(self):
        failure = RuntimeError("internal detail")
        with patch.object(market, "_get_json", side_effect=failure):
            overview = market.market_overview()
            self.assertEqual(set(overview["sources"].values()), {"unavailable"})
            self.assertEqual(market.market_trending()["error"], "Market data unavailable")
            self.assertEqual(market.market_history({"coin": "bitcoin"})["error"], "Market data unavailable")
        args = {"country": next(iter(iptv.COUNTRIES)), "query": "news"}
        with patch.object(iptv, "_load", side_effect=failure):
            for function in (iptv.iptv_list, iptv.iptv_play):
                self.assertEqual(function(args)["error"], "playlist unavailable")
        with patch.object(research.urllib.request, "urlopen", side_effect=failure):
            result = research.topic_scan({"topic": next(iter(research.CATEGORIES))})
            self.assertEqual(result["error"], "topic page unavailable")

    def test_tool_failures(self):
        agent = Orchestrator.__new__(Orchestrator)
        agent.registry = Mock()
        agent.registry.needs_confirm.return_value = False
        agent.registry.execute.side_effect = RuntimeError("internal detail")
        agent.conv = Mock()
        agent.events = []
        agent.pending = {"one": {"tool": "example", "args": {}}}
        for result in (agent._dispatch_tool_call("example", {}), agent.confirm("one", True)):
            self.assertIn("example", result["text"])
            self.assertNotIn("internal detail", result["text"])

    def test_web_failures(self):
        from arx.web.app import api_science_run, api_speak
        tool = Mock()
        tool.name = "example"
        tool.run.side_effect = RuntimeError("internal detail")
        with patch("arx.tools.science.get_science_tools", return_value=[tool]):
            response = api_science_run({"tool": "example"})
            self.assertEqual(response.status_code, 400)
            self.assertNotIn(b"internal detail", response.body)
        with patch("arx.voice.tts.speak", side_effect=RuntimeError("internal detail")):
            self.assertEqual(api_speak({"text": "hello"}), {"ok": False, "error": "Speech failed"})
