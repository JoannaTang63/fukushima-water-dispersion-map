"""Project Natural Earth land polygons into the Pacific-centred SVG path.

Usage:
    curl -L -o ne_110m_land.geojson \
      https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson
    python3 build_world_path.py ne_110m_land.geojson world_land_path.txt

The GeoJSON is public domain (Natural Earth terms of use) and is not stored in
this repository; world_land_path.txt and the generated Canvas already embed the
resulting path.
"""

import json
import sys

WIDTH = 1000
HEIGHT = 500
CUT = 30


def unwrap_ring(ring):
    if not ring:
        return []
    result = [[ring[0][0], ring[0][1]]]
    for lon, lat in ring[1:]:
        while lon - result[-1][0] > 180:
            lon -= 360
        while lon - result[-1][0] < -180:
            lon += 360
        result.append([lon, lat])
    return result


def clip_edge(points, axis, bound, keep_greater):
    if not points:
        return []
    output = []
    previous = points[-1]
    previous_inside = previous[axis] >= bound if keep_greater else previous[axis] <= bound
    for current in points:
        current_inside = current[axis] >= bound if keep_greater else current[axis] <= bound
        if current_inside != previous_inside:
            delta = current[axis] - previous[axis]
            t = (bound - previous[axis]) / delta if delta else 0
            intersection = [
                previous[0] + t * (current[0] - previous[0]),
                previous[1] + t * (current[1] - previous[1]),
            ]
            output.append(intersection)
        if current_inside:
            output.append(current)
        previous = current
        previous_inside = current_inside
    return output


def clip_ring(ring):
    points = unwrap_ring(ring)
    points = clip_edge(points, 0, CUT, True)
    points = clip_edge(points, 0, CUT + 360, False)
    return points


def project(point):
    lon, lat = point
    return ((lon - CUT) / 360 * WIDTH, (90 - lat) / 180 * HEIGHT)


def ring_to_path(ring):
    paths = []
    for shift in (-360, 0, 360):
        shifted = [[lon + shift, lat] for lon, lat in ring]
        points = clip_ring(shifted)
        if len(points) < 3:
            continue
        projected = [project(point) for point in points]
        path = "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in projected) + "Z"
        if path not in paths:
            paths.append(path)
    return "".join(paths)


def iter_polygons(geometry):
    if geometry.get("type") == "Polygon":
        yield geometry.get("coordinates", [])
    elif geometry.get("type") == "MultiPolygon":
        for polygon in geometry.get("coordinates", []):
            yield polygon


def main():
    if len(sys.argv) != 3:
        raise SystemExit("usage: build_world_path.py input.geojson output.txt")
    with open(sys.argv[1], "r", encoding="utf-8") as handle:
        data = json.load(handle)
    features = data.get("features", [data])
    paths = []
    for feature in features:
        properties = feature.get("properties", {})
        name = str(properties.get("NAME") or properties.get("name") or properties.get("ADMIN") or "")
        bbox = feature.get("bbox")
        if "antarctica" in name.lower() or (bbox and bbox[3] < -60):
            continue
        for polygon in iter_polygons(feature.get("geometry", {})):
            if polygon:
                path = ring_to_path(polygon[0])
                if path:
                    paths.append(path)
    with open(sys.argv[2], "w", encoding="utf-8") as handle:
        handle.write("".join(paths))
    print(f"wrote {len(paths)} polygons to {sys.argv[2]}")


if __name__ == "__main__":
    main()
