"""Capture a private showroom loop in a single pass and deliver a film and an aisle copy."""
import argparse
from base64 import b64decode
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen
from playwright.sync_api import sync_playwright

FPS = 24


def render(source, film, aisle, chromium):
    html = source.read_text(encoding='utf-8')
    if '<body>' not in html or '<canvas id="frame"' not in html:
        raise ValueError('Build the --film edition first')
    if film.suffix != '.mp4' or aisle.suffix != '.webm':
        raise ValueError('Choose an MP4 film and a WebM for the store')
    spec = ['-threads', '2', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
            '-color_primaries', 'bt709', '-color_trc', 'bt709']
    scale = ':out_color_matrix=bt709:out_range=tv'
    command = [
        'ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-threads', '2',
        '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', 'pipe:0',
        '-map', '0:v:0', '-vf', 'scale=1440:900'+scale, '-c:v', 'libx264',
        '-preset', 'veryfast', '-crf', '16', '-movflags', '+faststart', *spec, str(film),
        '-map', '0:v:0', '-vf', 'scale=960:600'+scale, '-c:v', 'libvpx-vp9',
        '-crf', '26', '-b:v', '0', '-cpu-used', '3', '-row-mt', '1', *spec, str(aisle)
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=chromium,
            args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        page = browser.new_page(offline=True, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.set_content(html.replace('<body>', '<body data-movie>'))
        page.wait_for_function('!!window.studioFrame', timeout=90000)
        count = round(page.evaluate('window.seconds') * FPS)
        with Popen(command, stdin=PIPE) as encoder:
            for n in range(count):
                data = page.evaluate("""f=>{
                  window.studioFrame(f)
                  return document.querySelector('canvas').toDataURL('image/jpeg',.975).split(',')[1]
                }""", n/count)
                if errors:
                    raise RuntimeError(errors)
                encoder.stdin.write(b64decode(data, validate=True))
                if n % FPS == 0:
                    print(f'{n}/{count}', flush=True)
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError('Encoding failed')
        browser.close()
        print(f'{film} and {aisle} · {count} frames at {FPS} fps')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('source', 'film', 'aisle'):
        parser.add_argument(name, type=Path)
    parser.add_argument('--chromium', default=which('chromium'))
    args = parser.parse_args()
    render(args.source, args.film, args.aisle, args.chromium)
