## Subagent Policy

- If reading files other than CLAUDE.md, checking the codebase, or performing web searches is required, always use a subagent to separate tokens and share a summary in order to conserve context.

## Project Overview

A simple XYZ molecule viewer for GitHub Pages. Displays multiple XYZ structures and allows toggling their visibility on and off using checkboxes.

## Tech Stack

- **3Dmol.js**: Vendored 3D molecular visualization library (`vendor/3Dmol-min.js`)
- **Figtree**: Font from Google Fonts (https://fonts.google.com/specimen/Figtree)
- **Vanilla HTML/CSS/JS**: No frameworks, simple static site
- **GitHub Pages**: Deployment target

## Key Features

1. **Multiple XYZ Support**: Allows input of multiple molecular structures in a textarea
2. **Checkbox Toggle**: Individually control the visibility of each molecule
3. **Dark Mode**: Three-mode toggle (auto / light / dark) with `prefers-color-scheme` support

## Development

```bash
# Start local development server
uv run python -m http.server 8000

# Or
npx serve .
```

Open http://localhost:8000 in your browser

## Architecture

```
/
├── index.html      # Main HTML, loads 3Dmol.js
├── style.css       # Styles (dark mode support using CSS variables)
├── app.js          # XYZ parsing, 3Dmol control, UI control
└── vendor/         # Vendored 3Dmol.js bundle and license notice
```

## Implementation Notes

- XYZ format: Coordinate lines only in the form “element symbol x y z” (no atom count or comment lines required)
- Use 3Dmol.js `addModel()` to add each molecule, and `setStyle()` to render spheres and bonds
- Manage multiple molecules by model ID, and use `show()` / `hide()` according to checkbox state
- Switch themes using CSS variables (`--bg-color`, `--text-color`, etc.)
- Detect system settings with the `prefers-color-scheme` media query
