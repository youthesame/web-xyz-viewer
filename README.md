![XYZ Molecular Viewer](.github/xyz-molecular-viewer.png)

# XYZ Molecule Viewer

A simple XYZ molecule viewer for GitHub Pages. Displays multiple XYZ structures and allows toggling their visibility using checkboxes.

## Features

- Multiple XYZ structure support
- Individual visibility toggle for each molecule
- Dark mode (auto / light / dark)
- 3D visualization with the vendored 3Dmol.js v2.5.5

## Usage

Enter XYZ coordinates in the textarea. Each molecule should have:
- A blank line separator between molecules
- Coordinate lines in the format: `element x y z`

Example:
```
O  0.000  0.000  0.117
H  0.000  0.757 -0.469
H  0.000 -0.757 -0.469

C  0.000  0.000  0.000
O  1.160  0.000  0.000
O -1.160  0.000  0.000
```

## Development

```bash
# Start local server
python -m http.server 8000
```

Open http://localhost:8000

## License

MIT

The vendored 3Dmol.js v2.5.5 is licensed under BSD-3-Clause. Its upstream
copyright and license notices are included in
`vendor/3Dmol-min.js.LICENSE.txt`.
