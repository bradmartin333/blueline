---
name: itch-description
description: >-
  Regenerate the itch.io page description as HTML from README.md, so it can be
  copied into the itch.io description editor. Use after the README changes, before
  a release tag, or when asked to "update the itch page", "sync the itch
  description", "make the itch description", or "HTML version of the README".
---

# itch.io description from README

The itch.io page description is not synced automatically. The deploy workflow
(`.github/workflows/deploy-itch.yml`) uses `butler`, which pushes build files
only, so editing `README.md` does not change the page text. Keep the page in
step by regenerating the HTML and pasting it in by hand.

## Steps

1. From the repo root, run:

   ```sh
   uv run .claude/skills/itch-description/scripts/readme_to_itch.py
   ```

   This writes `itch-description.html` at the repo root. It is a bare HTML
   fragment (no `<html>`/`<body>`), which is what the itch.io description editor
   expects in HTML mode. The first line is a generated-file comment.

2. Open the file, copy everything, and paste it into the itch.io dashboard:
   the game's **Edit game** page, **Description**, switched to **HTML** mode
   (not the rich-text editor, which would re-wrap the markup).

3. Check the preview renders the tables and badges.

## Notes

- The script takes optional arguments: `<input.md> <output.html>`.
- The output is generated. Do not edit it by hand; change `README.md` and rerun.
- Badge images load from shields.io and the paco-juego link is external, so the
  page needs network access to show them.
- Only `tables` and `sane_lists` markdown extensions are enabled. If the README
  gains syntax these don't cover (footnotes, admonitions), add the extension to
  the `markdown.markdown(...)` call in the script.
- The script is in `.claude/skills/itch-description/scripts/`. Its dependency
  (`markdown`) comes from PEP 723 inline metadata, so it runs through `uv run`
  with nothing installed in the repo.
