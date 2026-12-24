#!/bin/sh
# Rebuilds app/fonts/*.woff2 from the upstream Newsreader variable fonts (SIL OFL 1.1).
# Originals: https://github.com/google/fonts/tree/main/ofl/newsreader  →  assets-src/fonts/
# What it does: pins the weight axis at 400 (this site is set in one weight), keeps the whole
# optical-size axis (6–72), and keeps only the characters the site uses, including the rupee sign.
#   cd apps/lawfirm && uv run --with fonttools --with brotli sh tools/subset-fonts.sh
set -e
UNI="U+0020-007E,U+00A0-00FF,U+0131,U+0152,U+0153,U+2009,U+200A,U+2013,U+2014,U+2018,U+2019,U+201A,U+201C,U+201D,U+201E,U+2020,U+2021,U+2022,U+2026,U+202F,U+2032,U+2033,U+2039,U+203A,U+2044,U+20B9,U+2212"
for S in Roman Italic; do
  fonttools varLib.instancer "assets-src/fonts/Newsreader-$S.ttf" wght=400 -o "assets-src/fonts/tmp-$S.ttf" -q
  pyftsubset "assets-src/fonts/tmp-$S.ttf" --unicodes="$UNI" --layout-features='*' --flavor=woff2 \
    --no-hinting --desubroutinize --name-IDs='1,2,3,4,6' --drop-tables+=DSIG \
    --output-file="app/fonts/Newsreader-$S-opsz.woff2"
  rm -f "assets-src/fonts/tmp-$S.ttf"
done
ls -la app/fonts
