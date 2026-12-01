"""Prepare supplied poster and sticker delivery copies without changing originals."""
import argparse
import hashlib
import io
import json
from pathlib import Path

from PIL import Image, ImageCms

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'public/media/drawings'
SRGB_PROFILE = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB'))
SRGB_BYTES = SRGB_PROFILE.tobytes()
# Primary connected alpha component. Other components in the supplied sheet are
# isolated brush specks (largest 211px versus this sticker's 820,646px).
STICKER_BOX = (367, 495, 1500, 1438)
STICKER_PADDING = 12


def read_srgb(path):
    with Image.open(path) as source:
        image = source.convert('RGBA')
        profile = source.info.get('icc_profile')
        if profile:
            alpha = image.getchannel('A')
            image = ImageCms.profileToProfile(
                image.convert('RGB'),
                ImageCms.ImageCmsProfile(io.BytesIO(profile)),
                SRGB_PROFILE, outputMode='RGB',
            ).convert('RGBA')
            image.putalpha(alpha)
        return image


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--source-dir', type=Path, default=ROOT / 'material/My drawings')
    args = parser.parse_args()
    inputs = [args.source_dir / '6.poster.png', args.source_dir / '6.poster-sticker.png']
    hashes = [hashlib.sha256(path.read_bytes()).hexdigest() for path in inputs]
    DEST.mkdir(parents=True, exist_ok=True)

    poster = read_srgb(inputs[0])
    poster.save(DEST / 'judo-poster-full.webp', lossless=True, method=6, icc_profile=SRGB_BYTES)
    preview = poster.copy()
    preview.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
    preview.save(DEST / 'judo-poster.webp', quality=92, method=6, icc_profile=SRGB_BYTES)

    sticker = read_srgb(inputs[1]).crop(STICKER_BOX)
    framed = Image.new('RGBA', (sticker.width + 2 * STICKER_PADDING, sticker.height + 2 * STICKER_PADDING))
    framed.paste(sticker, (STICKER_PADDING, STICKER_PADDING))
    framed.save(DEST / 'judo-sticker.webp', lossless=True, method=6, icc_profile=SRGB_BYTES)

    assert hashes == [hashlib.sha256(path.read_bytes()).hexdigest() for path in inputs], 'Source files changed.'
    report = {'sources_unchanged': True, 'sticker_source_box': STICKER_BOX, 'exports': []}
    for name in ['judo-poster.webp', 'judo-poster-full.webp', 'judo-sticker.webp']:
        path = DEST / name
        with Image.open(path) as exported:
            report['exports'].append({'name': name, 'size': exported.size, 'bytes': path.stat().st_size, 'mode': exported.mode, 'icc_bytes': len(exported.info.get('icc_profile', b''))})
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
