"""Render a complete, silent SipZip cycle at a fixed timestep, offline."""

import argparse
from math import pi
from pathlib import Path
from shutil import which
import subprocess

from playwright.sync_api import sync_playwright

TAKES = ['catcher', 'bottles', 'cobalt', 'fuchsia', 'lime']


def render(source: Path, output: Path, take: str, chromium: str | None):
    fps = 24
    frames = round(4 * pi / .98 * fps)
    script = source.read_text(encoding='utf8')
    if 'data-movie' not in script or '<body>' not in script:
        raise ValueError('Build the standalone SipZip HTML first')
    if output.suffix.lower() not in ['.mp4', '.webm']:
        raise ValueError('Output must be MP4 or WebM')
    webm = output.suffix.lower() == '.webm'
    codec = (['-c:v', 'libvpx-vp9', '-crf', '24', '-b:v', '0', '-row-mt', '1', '-cpu-used', '3']
             if webm else ['-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', '-movflags', '+faststart'])
    size = '960:600' if webm else '1440:900'
    command = [
        'ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-f', 'image2pipe',
        '-framerate', str(fps), '-c:v', 'mjpeg', '-i', 'pipe:0', '-an',
        '-vf', 'scale=' + size + ':out_color_matrix=bt709:out_range=tv',
        *codec, '-threads', '2', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', str(output)
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=chromium,
            args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        page = browser.new_page(reduced_motion='reduce', offline=True,
                                viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.set_content(script.replace('<body>', '<body data-movie>'))
        page.evaluate('()=>document.fonts.ready.then(()=>true)')
        if errors:
            raise RuntimeError(errors)
        with subprocess.Popen(command, stdin=subprocess.PIPE) as ff:
            for i in range(frames):
                page.evaluate('([t,id])=>window.studioFrame(t,id)', [i / frames, TAKES.index(take)])
                if errors:
                    raise RuntimeError(errors)
                ff.stdin.write(page.screenshot(type='jpeg', quality=96, timeout=60000))
                if i % fps == 0:
                    print(f'{i}/{frames}', flush=True)
            ff.stdin.close()
            if ff.wait():
                raise RuntimeError('FFmpeg failed')
        browser.close()
    print(f'{output} · {frames} frames at {fps} fps')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--take', choices=TAKES, default='catcher')
    parser.add_argument('--chromium', default=which('chromium'))
    args = parser.parse_args()
    render(args.source, args.output, args.take, args.chromium)
