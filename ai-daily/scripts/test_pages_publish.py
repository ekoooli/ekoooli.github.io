import tempfile
import unittest
from pathlib import Path

from pages_publish import sanitize_markdown, validate_public_tree


class PagesPublishTest(unittest.TestCase):
    def test_removes_xhs_tokens_and_keeps_explore_links(self):
        query_key = "xsec_" + "token"
        source = (
            "[note](https://www.xiaohongshu.com/explore/abc?"
            + query_key + "=secret123&xsec_source=pc_search)"
        )
        self.assertEqual(
            sanitize_markdown(source),
            "[note](https://www.xiaohongshu.com/explore/abc)",
        )

    def test_validation_rejects_local_artifact_links(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            address = "127" + ".0" + ".0" + ".1"
            (root / "index.html").write_text(
                '<a href="http://' + address + ':3425/a/private/">issue</a>',
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                validate_public_tree(root)

    def test_validation_rejects_xhs_tokens(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            query_key = "xsec_" + "token"
            (root / "issue.md").write_text(
                "https://www.xiaohongshu.com/explore/abc?" + query_key + "=secret123",
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                validate_public_tree(root)

    def test_validation_rejects_linuxdo_browser_profile(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "browser-profile-linuxdo").mkdir()
            with self.assertRaises(ValueError):
                validate_public_tree(root)

    def test_validation_allows_project_without_private_runtime_data(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "README.md").write_text("Public project", encoding="utf-8")
            validate_public_tree(root)


if __name__ == "__main__":
    unittest.main()
