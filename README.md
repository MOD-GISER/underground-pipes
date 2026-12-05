# Alex West – Underground Pipes (3D viewer)
Preliminary model made from the pipe plan DXF. Verify against the signed drawings before any site work.

| File | What to edit |
|---|---|
| config.js | colours, title, from/to text of every line, "in progress" buildings |
| pipes-data.js | one row per straight pipe (line, type, size, service, E/N, axis level) |
| flow.js | flow arrows |
| siteplan.js | site plan lines |
| buildings/*.js | light building models |

New building: add `buildings/<name>.js`, one `<script>` line in index.html, and one colour/link line in config.js.
Coordinates: WGS 84 / UTM 35N. Z = pipe axis level from sea level.

## Version 2 (29 Nov 2026)
Every line (UG-01 to UG-28A) was re-traced by hand from its start to its end. Pipes shown red in "Level check"
have no level written on the drawing at that end; confirm them on the profiles or on site.

## Fittings (added 2026-11-30)
Elbows (mitred), tees and reducers are in `pipes-data.js` (`PIPES.fit`).
- 179 elbows: 110 match an elbow on the drawing, 69 are marked CHECK (reason shown in the popup).
- 20 tees / branches and 15 reducers.
- 6 elbow blocks on the drawing are not modelled.
- Layers panel: "Highlight fittings" shows them in white, and the ones to check in red.

Note: elbows keep their own coordinates. If you move a pipe row by hand, move its elbow in `PIPES.fit` too.


## Distribution building
The Distribution building (from the aeration-tank model, layer `chamber`) is shown as its own building/layer. The three DN2600 pipes that leave it (UG-08, UG-09, UG-10) are marked with red rings and labels; toggle under Layers → "Pipe exits from the Distribution building". Edit the `exits` list in `config.js` to change them.

## Walk-through
Press **Walk** in the top bar. Drag to look, W A S D / arrows / on-screen pad to move, Q E down / up, Shift = fast, double-click = go there. Pick a line and press **Fly along pipe** to travel along it (inside the pipe, or just above it when "Inside pipe" is off).
