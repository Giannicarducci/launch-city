# Help build Launch City

Thanks for helping make hands-on product management practice more useful and fun. Code, design, writing, accessibility reviews, and thoughtful playtesting are all welcome.

## Start here

1. Try Quick play or Start career and browse the existing issues.
2. For a small fix, open a pull request directly. For a new level or major mechanic, open an issue describing the player experience first.
3. Fork the repository, create a branch, and edit the source in `dist/`.
4. Run all source checks with `node tests/offline.cjs` using Node.js 22 or newer. Build the standalone game and both release archives with `python3 build.py out --zip`, then check the packaged career with `node tests/offline.cjs out/Launch-City-Career.html`. GitHub Actions runs these same offline checks.
5. Open a pull request explaining the problem, what changed, and how you checked it. Add screenshots for visible changes.

No package install or paid AI service is required. Serve the project with `python3 -m http.server 8000` and visit `http://localhost:8000/dist/`. Live model tests are optional and need local Ollama; do not run them against a cloud service.

## Useful contributions

- Report confusing moments with reproduction steps, browser version, and expected behavior.
- Improve keyboard controls, focus visibility, screen reader support, and readable layouts.
- Add original scenarios with observable evidence and meaningful consequences; see FUTURE-LEVELS.md.
- Strengthen save migration and keep career, practice, and replay state isolated.
- Test guided mode and local AI fallbacks. Simulated outcomes must remain grounded in the game rules.

Do not include private player transcripts, personal documents, credentials, or real customer data. Use original or appropriately licensed assets and retain third-party notices. By contributing project code you agree to its MIT license; identify any assets with separate terms.

Be constructive and respectful. Critique decisions and work, and explain how a suggestion improves the player's experience.
