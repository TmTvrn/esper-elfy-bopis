#!/bin/sh
# From this directory after verify.py and sheets.py. Requires Inkscape and Poppler.
set -eu
dest=$(mktemp -d)
for f in sheets/0*.svg
do
    inkscape "$f" -o "$dest/$(basename "$f" .svg).pdf"
done
pdfunite "$dest"/0*.pdf Sixth-Berth.pdf
pdfinfo Sixth-Berth.pdf | grep -E 'Pages|Page size'
