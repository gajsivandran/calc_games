import re, pathlib, sys
root = pathlib.Path(__file__).resolve().parent
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=STIX+Two+Text:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">'
css = (root/"core.css").read_text(); core = (root/"art.js").read_text() + "\n" + (root/"core.js").read_text()
out = root.parent/"games"
for f in sorted((root/"games").glob("*.js")):
    src = f.read_text()
    title = re.search(r"//\s*@title\s+(.+)", src).group(1).strip()
    desc = re.search(r"//\s*@desc\s+(.+)", src).group(1).strip()
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{FONTS}
<style>
{css}</style>
</head>
<body>
<noscript>This game needs JavaScript.</noscript>
<script>
{core}
</script>
<script>
{src}
</script>
</body>
</html>
"""
    (out/(f.stem+".html")).write_text(html)
    print("built", f.stem)

# Redback Raid: standalone arcade game with its own question bank
sp = root/"spider"
html = (sp/"redback-raid.html").read_text().replace("/*QUESTIONS*/", (sp/"questions.js").read_text()).replace("/*ART*/", (root/"art.js").read_text())
(out/"redback-raid.html").write_text(html)
print("built redback-raid")
