# Pack 07 · Robots — Provenance

- **Base commit**: `ca6c46b` (`codex/design-guide`)
- **Generator**: Antigravity built-in `generate_image` tool (model name, resolution slider, and alpha/format controls are not exposed in the tool schema; native 2K was requested in the prompt text).
- **References passed individually**:
  - `121-01.jpg` <- `refs/121-01.jpg` (`AspectRatio: 3:4`, output `864x1152` RGB JPEG, opaque, no upscaling)
  - `133-01.jpg` <- `refs/133-01.jpg` (`AspectRatio: 2:3`, output `832x1248` RGB JPEG, opaque, no upscaling)
- **Prompt summary**: Rebuilt each retail window carton straight-on orthographic from directly in front (parallel edges, no tilt, no visible sides, narrow margin, all corners in frame, flat neutral mid-gray `#808080` backdrop), preserving each robot's identity and brief copy (`N.E.O` / `LIMITED EDITION`; `ROBOT COMMANDER` / `LIGHTS & SOUNDS`), reconstructing hand-occluded areas, and removing hands, shelving, neighboring boxes, and price tickets.
- **Limitations**: `generate_image` does not expose a 2K pixel-size control or transparent PNG output, so outputs are ~1MP opaque JPEGs kept at original native pixels without fake upscaling.
