"""Create a vector display mask for Nora; never modify the supplied artwork.

Requires Pillow, NumPy and SciPy. Keep the largest nonzero-alpha 4-connected
component, including its faint contour and shadow, then fill its holes and add
a 3px safety margin. Trace exact pixel-face edges into an SVG path. The original
PNG/WebP files remain unchanged; the website applies this mask when displaying them.
"""
import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
CHARACTERS = ROOT / 'public/media/mixed-lives/art/characters'


def trace_edges(mask):
    """Trace clockwise boundary faces, with foreground on each edge's right."""
    edges = defaultdict(list)
    top = np.zeros_like(mask)
    top[1:] = mask[:-1]
    right = np.zeros_like(mask)
    right[:, :-1] = mask[:, 1:]
    bottom = np.zeros_like(mask)
    bottom[:-1] = mask[1:]
    left = np.zeros_like(mask)
    left[:, 1:] = mask[:, :-1]

    for y, x in np.argwhere(mask & ~top):
        edges[(int(x), int(y))].append((int(x + 1), int(y)))
    for y, x in np.argwhere(mask & ~right):
        edges[(int(x + 1), int(y))].append((int(x + 1), int(y + 1)))
    for y, x in np.argwhere(mask & ~bottom):
        edges[(int(x + 1), int(y + 1))].append((int(x), int(y + 1)))
    for y, x in np.argwhere(mask & ~left):
        edges[(int(x), int(y + 1))].append((int(x), int(y)))

    # The filled and dilated Nora silhouette has one simple outer boundary.
    # Refuse ambiguous input instead of silently cutting a future replacement.
    if any(len(successors) != 1 for successors in edges.values()):
        raise ValueError('Ambiguous contour: inspect the replacement source.')

    loops = []
    while edges:
        start = min(edges, key=lambda point: (point[1], point[0]))
        current = start
        loop = []
        while True:
            loop.append(current)
            current = edges.pop(current)[0]
            if current == start:
                break
        loops.append(loop)

    simplified = []
    for loop in loops:
        corners = []
        for index, point in enumerate(loop):
            before = loop[index - 1]
            after = loop[(index + 1) % len(loop)]
            cross = ((point[0] - before[0]) * (after[1] - point[1])
                     - (point[1] - before[1]) * (after[0] - point[0]))
            if cross:
                corners.append(point)
        simplified.append(corners)
    return simplified


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', type=Path, default=CHARACTERS / 'nora.png')
    parser.add_argument('--output', type=Path, default=CHARACTERS / 'nora-display-mask.svg')
    args = parser.parse_args()
    original_hash = hashlib.sha256(args.source.read_bytes()).hexdigest()
    with Image.open(args.source) as source:
        size = source.size
        alpha = np.asarray(source.convert('RGBA').getchannel('A'))

    # ndimage.label's default structure is 4-neighbor connectivity in 2D.
    labels, count = ndimage.label(alpha > 0)
    if not count:
        raise ValueError('The source contains no visible pixels.')
    sizes = np.bincount(labels.ravel())
    order = np.argsort(sizes[1:])[::-1] + 1
    main_component = labels == order[0]
    yy, xx = np.ogrid[-3:4, -3:4]
    disk = xx * xx + yy * yy <= 9
    mask = ndimage.binary_fill_holes(ndimage.binary_dilation(
        ndimage.binary_fill_holes(main_component), structure=disk))
    loops = trace_edges(mask)

    # Verify the exact traced geometry before writing the vector mask.
    rendered = Image.new('L', size)
    draw = ImageDraw.Draw(rendered)
    for loop in loops:
        draw.polygon(loop, fill=255)
    inside = np.asarray(rendered) > 0
    lost_main_pixels = int(np.sum(main_component & ~inside))
    if lost_main_pixels:
        raise ValueError(f'The mask would remove {lost_main_pixels} main pixels.')

    # Nora's detached upper-left ghost arc is the second-largest component.
    ghost_pixels = labels == order[1]
    ghost_remaining = int(np.sum(ghost_pixels & inside))
    if ghost_remaining:
        raise ValueError(f'The detached ghost arc is not fully removed: {ghost_remaining}px.')

    paths = []
    for loop in loops:
        paths.append('M ' + ' L '.join(f'{x} {y}' for x, y in loop) + ' Z')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size[0]}" height="{size[1]}" '
           f'viewBox="0 0 {size[0]} {size[1]}">\n'
           '<!-- Vector display mask; source artwork pixels are unchanged. -->\n'
           f'<path fill="#fff" d="{" ".join(paths)}"/>\n</svg>\n')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(svg, encoding='utf-8')
    if hashlib.sha256(args.source.read_bytes()).hexdigest() != original_hash:
        raise ValueError('The original source changed unexpectedly.')
    print(json.dumps({
        'size': size,
        'main_component_pixels': int(sizes[order[0]]),
        'main_pixels_preserved': int(np.sum(main_component & inside)),
        'main_pixels_lost': lost_main_pixels,
        'ghost_arc_pixels': int(sizes[order[1]]),
        'ghost_arc_pixels_remaining': ghost_remaining,
        'svg_path_count': len(loops),
        'svg_vertices': sum(map(len, loops)),
        'svg_bytes': args.output.stat().st_size,
        'original_source_unchanged': True,
    }, indent=2))


if __name__ == '__main__':
    main()
