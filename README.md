# claude-to-pi website

The landing page for [claude-to-pi](https://github.com/tistaharahap/claude-to-pi), a Claude Code plugin that runs subagents on [pi](https://pi.dev). It is published at https://claude-to-pi.sleek-inc.app.

It is a static site with no build step: `index.html`, `styles.css` (which imports `tokens.css` and `base.css`), `script.js`, `art-data.js` and the self-hosted Martian Mono font in `fonts/`. Serve the folder with any static host.

```
python3 -m http.server 8000
```

## Where the facts come from

- The plugin's messaging, commands and sample output come from the plugin's README (0.7.0).
- Provider and model counts (43 providers, 206 Bedrock models, 335 on Vercel AI Gateway, 528 on OpenRouter, 75 image models) and every model reference were read from pi 1.8.0's bundled catalog. Recount them when pi's catalog moves.
- The Yeta and Asari tabs use each service's own documented base URL and model id (both OpenAI-compatible; Yeta is Anthropic-compatible too) in pi's `models.json` format. They have not been run.
- The decision and image examples (Jev, Clef, FLUX 3, Recraft) use the `models.classify` and `models.generateImages` calls from pi's codemode docs, with `"defaultTools": ["+codemode"]` in pi's settings. They have not been run end to end through the plugin.

## Design

Built with the Hallmark design skill: Terminal theme, Map / Diagram shape. The stamp at the top of `styles.css` records the decisions, and `.hallmark/log.json` the build. `art-data.js` holds the hero picture: the letter pi as a grid of brightness levels, drawn on a canvas with one character of pi's provider names per cell.
