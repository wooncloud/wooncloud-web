"""Wanted Sans 를 사이트에 쓸 조각으로 나누고 wanted-sans.css 를 만든다.

쓰기: python build.py <WantedSansVariable.ttf>   (fonttools, brotli 필요)
원본: npm 의 wanted-sans@1.0.3, SIL Open Font License 1.1 (OFL.txt)

글을 고쳐 새 글자가 생겨도 ko-rest 에서 불러오므로 다시 돌리지 않아도 된다.
다시 돌리면 자주 쓰는 글자를 ko-site 하나로 모아 처음 받는 양이 줄어든다.
"""

import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = pathlib.Path(__file__).parent
WEIGHTS = (400, 800)

font = instancer.instantiateVariableFont(
    TTFont(sys.argv[1]), {"wght": (WEIGHTS[0], WEIGHTS[0], WEIGHTS[1])}
)
base = HERE / "base.tmp.ttf"
font.save(base)
supported = set(font.getBestCmap())

used = set()
for path in (HERE.parents[1]).rglob("*"):
    if path.suffix in {".ts", ".tsx"}:
        used |= {ord(char) for char in path.read_text("utf8")}

# KS X 1001 의 한글 2,350자. 블로그 제목처럼 미리 알 수 없는 글까지 덮는다
common = {
    ord(bytes([row, cell]).decode("euc-kr"))
    for row in range(0xB0, 0xC9)
    for cell in range(0xA1, 0xFF)
}
site = {code for code in used if 0xAC00 <= code <= 0xD7A3}
latin = {*range(0x20, 0x100), *range(0x2010, 0x2028), 0x20AC, 0x2122}

slices = {
    "latin": latin & supported,
    "ko-site": site & supported,
    "ko-rest": (common - site) & supported,
}


def ranges(codes):
    out, start, last = [], None, None
    for code in [*sorted(codes), None]:
        if start is not None and code != last + 1:
            out.append(f"U+{start:X}" + (f"-{last:X}" if last > start else ""))
            start = None
        if start is None:
            start = code
        last = code
    return ", ".join(out)


css = ["/* build.py 가 만든다. 손으로 고치지 않는다 */"]
for name, codes in slices.items():
    options = subset.Options(flavor="woff2", hinting=False)
    options.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "tnum"]
    piece = TTFont(base)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(piece)
    target = HERE / f"wanted-sans-{name}.woff2"
    subset.save_font(piece, str(target), options)
    print(name, len(codes), f"{target.stat().st_size / 1024:.0f}KB")
    css.append(
        f"""@font-face {{
  font-family: "Wanted Sans";
  src: url("./{target.name}") format("woff2");
  font-weight: {WEIGHTS[0]} {WEIGHTS[1]};
  font-display: swap;
  unicode-range: {ranges(codes)};
}}"""
    )

(HERE / "wanted-sans.css").write_text("\n\n".join(css) + "\n", "utf8")
base.unlink()
