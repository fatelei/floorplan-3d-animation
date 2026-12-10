---
name: floorplan-3d-animation
description: Convert a 2D architectural floor plan image (户型图) into a cinematic 3D animated architectural visualization with procedural 3D walls, furniture placement, radial material reveal, daytime sunlight simulation, evening family movement trails (动线), and night-time building zoom-out. Use when the user provides a floor plan image and asks to generate a 3D animation, 3D model, or "a day in this floorplan" video.
---

# Floor Plan to 3D Animation (`floorplan-3d-animation`)

Turn any 2D floor plan image (户型图) into a cinematic 3D architectural animation inspired by the "A Day in This Floorplan" (《这张户型图里，过一天会是什么样？》) vertical video format.

## Capabilities

1. **2D-to-3D Extrusion**: Starts with the 2D blueprint on a desk (with ruler, pen, coffee cup), then smoothly extrudes 3D walls upward.
2. **Procedural 3D Furniture Placement**: Populates every room with white-clay (`白模`) 3D furniture that springs into place according to the floor plan layout.
3. **Radial Material Reveal**: A glowing scan ring expands across the unit, transforming the white model into warm wood floors, tiles, and textured furniture.
4. **Daytime Sunlight Simulation**: Real-time directional sun sweeps from morning (`07:50`) to late afternoon (`16:50`), casting moving shadows through south-facing windows and balconies.
5. **Evening Lights & Movement Trails (动线)**: Dusk ambient lighting, warm interior lights, and color-coded glowing paths showing family members' evening routines.
6. **Lights Out & High-Rise Zoom-Out**: Lights switch off room by room at `22:00`, then the camera pulls back to reveal the apartment inside a lit night-time residential tower and city skyline.

---

## Workflow

Follow these steps whenever the user provides a floor plan image (or asks for a 3D floor plan animation):

### Step 1: Analyze the Floor Plan Image

Inspect the user's floor plan image carefully and extract:
1. **Overall dimensions** (`width` X in meters, `depth` Z in meters). If dimensions are printed on the drawing, use them; otherwise estimate proportionally (typical 100㎡ ≈ 11m × 9m, 140㎡ ≈ 13m × 11m, 175㎡ ≈ 14m × 12.5m).
2. **Coordinate system**:
   - Origin `(0, 0)` is the **top-left (North-West)** corner of the floor plan.
   - `+X` goes **Right (East)** from `0` to `width`.
   - `+Z` goes **Down (South)** from `0` to `depth`.
   - `+Y` goes **Up** (wall height defaults to `2.8`m).
3. **Rooms**: Bounding boxes `[x1, z1, x2, z2]`, Chinese/English name, room `type`, and `floorMaterial` (`wood`, `tile`, `balcony`).
4. **Walls & Openings**:
   - Exterior walls (`thickness: 0.24`, `isExterior: true`) and interior partition walls (`thickness: 0.14`).
   - Windows (`type: "window"`, `sill: 0.9`, `height: 1.5`) and doors (`type: "door"`, `height: 2.1`) or sliding glass balcony doors (`type: "sliding_door"`, `height: 2.3`).
5. **Furniture**: Match the furniture icons visible in the floor plan (or furnish rooms sensibly if the blueprint is bare).
6. **Story / Movement Trails (Optional)**: Default to a 3-person family (`妈妈`, `女儿`, `爸爸`) entering from the entrance (`玄关`) and moving to kitchen, bedroom, bathroom, and dining table, or customize per user request.

### Step 2: Generate `floorplan.json`

Write a JSON file following this schema (see `examples/sample_floorplan.json` for a complete reference):

```json
{
  "meta": {
    "title": "这张户型图里，\n过一天会是什么样？",
    "unitName": "C户型 · 三室两厅两卫 · 约175㎡",
    "width": 13.8,
    "depth": 10.6,
    "wallHeight": 2.8,
    "aspect": "9:16"
  },
  "rooms": [
    {
      "id": "living",
      "name": "横厅",
      "type": "living",
      "bounds": [4.0, 4.3, 13.8, 9.2],
      "floorMaterial": "wood",
      "lightPos": [7.5, 6.8]
    }
  ],
  "walls": [
    {
      "x1": 0, "z1": 0, "x2": 13.8, "z2": 0,
      "thickness": 0.24,
      "isExterior": true,
      "openings": [
        { "type": "window", "offset": 0.6, "width": 1.4, "sill": 1.0, "height": 1.4 }
      ]
    }
  ],
  "furniture": [
    { "type": "bed_double", "x": 2.0, "z": 6.8, "rotation": 0, "scale": 1.0 },
    { "type": "sofa_l", "x": 6.6, "z": 7.0, "rotation": 0, "scale": 1.0 }
  ],
  "characters": [
    {
      "name": "妈妈",
      "color": "#ffaa33",
      "waypoints": [
        { "t": 0.0, "x": 11.8, "z": 4.8 },
        { "t": 0.25, "x": 11.8, "z": 2.2 },
        { "t": 0.75, "x": 11.5, "z": 7.0 }
      ]
    }
  ]
}
```

#### Supported Furniture `type` Values
- **Bedroom**: `bed_double`, `bed_single`, `nightstand`, `wardrobe`, `desk`, `chair`
- **Living Room**: `sofa_l`, `sofa_3`, `coffee_table`, `tv_console`, `rug`, `armchair`, `plant`
- **Dining Room**: `dining_table` (includes 6 chairs automatically), `sideboard`
- **Kitchen**: `kitchen_counter`, `kitchen_island`, `fridge`
- **Bathroom**: `toilet`, `vanity`, `bathtub`, `shower`
- **Balcony**: `balcony_set`, `plant`

### Step 3: Bundle Standalone Interactive HTML

Run the bundled Python script to inject `floorplan.json` (and optionally the user's original floor plan image as the blueprint base) into `templates/viewer.html`:

```bash
python3 scripts/build_html.py \
  --data floorplan.json \
  --template templates/viewer.html \
  --output floorplan_3d_animation.html \
  --blueprint /path/to/user_floorplan.png
```

The resulting `floorplan_3d_animation.html` is a single self-contained HTML file that:
- Plays the full 7-act cinematic 3D animation automatically.
- Provides interactive controls: Play/Pause, timeline scrubber, Act jump buttons, Free Orbit Camera toggle, and a **Record Video (.webm)** button.

### Step 4: Render MP4 Video (Required Default Output)

Always render the final `.mp4` video directly using `scripts/render_video.mjs` (unless the user explicitly asks for HTML-only preview). The script starts its own temporary local server and shuts it down automatically once rendering finishes—do **not** leave a separate background HTTP server running.

```bash
node scripts/render_video.mjs \
  --html floorplan_3d_animation.html \
  --output floorplan_3d_animation.mp4 \
  --fps 24 --width 720 --height 1280
```

*(Uses `playwright-core` + system Chrome + `ffmpeg`. For 1080p vertical output, pass `--width 1080 --height 1920 --fps 30`.)*

## Quality Checklist

Before delivering to the user, verify:
- [ ] All rooms in the user's floor plan are represented with accurate relative positions and proportions.
- [ ] Doors and south-facing windows/balconies are placed on the correct walls so sunlight casts realistic shadows.
- [ ] Furniture items do not clip through walls or overlap each other.
- [ ] The standalone HTML opens cleanly with no console errors.
