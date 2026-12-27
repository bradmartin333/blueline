# /// script
# requires-python = ">=3.10"
# dependencies = ["markdown>=3.5"]
# ///
"""Convert README.md into an HTML fragment for pasting into the itch.io description.

Usage (from the repo root):
    uv run .claude/skills/itch-description/scripts/readme_to_itch.py
    uv run .claude/skills/itch-description/scripts/readme_to_itch.py README.md itch-description.html

Output is a bare HTML fragment (no <html>/<body>), which itch.io's description
editor accepts in its HTML mode. Relative links are left as-is.
"""

import sys
from pathlib import Path

import markdown

REPO_ROOT = Path(__file__).resolve().parents[4]

# README lines left out of the itch.io description (the badge row and the
# intro paragraph). Matched by prefix on the stripped line.
OMIT_PREFIXES = ("![", "a fly fishing sim adapted from")


def strip_omitted(text: str) -> str:
    return "\n".join(
        line for line in text.splitlines()
        if not line.lstrip().startswith(OMIT_PREFIXES)
    )


def main() -> None:
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else REPO_ROOT / "README.md"
    dst = Path(sys.argv[2]) if len(sys.argv) > 2 else REPO_ROOT / "itch-description.html"

    text = strip_omitted(src.read_text(encoding="utf-8"))
    body = markdown.markdown(text, extensions=["tables", "sane_lists"])

    header = (
        "<!-- Generated from README.md by "
        ".claude/skills/itch-description/scripts/readme_to_itch.py. Do not edit by hand. -->\n"
    )
    dst.write_text(header + body + "\n", encoding="utf-8")
    print(f"wrote {dst} ({len(body)} chars of HTML from {src.name})")


if __name__ == "__main__":
    main()
