#!/usr/bin/env python3
"""Bundle a floorplan.json (and optional blueprint image) into a standalone HTML viewer."""

import argparse
import base64
import json
import mimetypes
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description="Build standalone 3D floorplan animation HTML")
    parser.add_argument("--data", required=True, help="Path to floorplan.json")
    parser.add_argument("--template", required=True, help="Path to templates/viewer.html")
    parser.add_argument("--output", required=True, help="Output standalone HTML path")
    parser.add_argument("--blueprint", default=None, help="Optional path to original 2D floorplan image")
    args = parser.parse_args()

    data = json.loads(Path(args.data).read_text(encoding="utf-8"))
    html = Path(args.template).read_text(encoding="utf-8")

    data_json = json.dumps(data, ensure_ascii=False)
    html = html.replace("/*__FLOORPLAN_DATA__*/ null /*__END_FLOORPLAN_DATA__*/", data_json)

    if args.blueprint:
        bp_path = Path(args.blueprint)
        mime, _ = mimetypes.guess_type(bp_path.name)
        mime = mime or "image/png"
        b64 = base64.b64encode(bp_path.read_bytes()).decode("ascii")
        data_url = f"data:{mime};base64,{b64}"
        html = html.replace(
            "/*__BLUEPRINT_DATA_URL__*/ null /*__END_BLUEPRINT_DATA_URL__*/",
            json.dumps(data_url),
        )

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(html, encoding="utf-8")
    print(f"Generated standalone 3D floorplan animation: {out_path}")


if __name__ == "__main__":
    main()
