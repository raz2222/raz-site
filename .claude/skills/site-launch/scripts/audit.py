import re,pathlib,collections,json,sys
K=pathlib.Path(sys.argv[1]); H=sorted(K.glob("*.html")); names={p.name for p in H}
T=collections.defaultdict(list); D=collections.defaultdict(list)
for p in H:
    t=p.read_text(); b=[]
    ti=re.search(r"<title>(.*?)</title>",t).group(1); T[ti].append(p.name)
    d=re.search(r'name="description" content="([^"]*)"',t); d=d.group(1) if d else ""; D[d].append(p.name)
    if not 45<=len(d)<=165: b.append(f"desc {len(d)}")
    if len(re.findall("<h1",t))!=1: b.append("h1 x%d"%len(re.findall("<h1",t)))
    c=len(re.findall('property="og:title"',t)); 
    if c!=1: b.append(f"og x{c}")
    if t.count('rel="canonical"')!=1: b.append("canonical x%d"%t.count('rel="canonical"'))
    if "—" in t or "–" in t: b.append("dash")
    if re.search(r"<script(?![^>]*(src=|ld\+json))",t): b.append("inline script")
    if re.search(r"\son(click|load|error|submit)=",t): b.append("inline handler")
    for m in re.findall(r"<img[^>]*>",t):
        if "alt=" not in m: b.append("noalt "+m[:60])
        if "width=" not in m: b.append("nosize "+m[:60])
    ids=set(re.findall(r'id="([^"]+)"',t))
    for h in set(re.findall(r'(?:href|src)="([^"]+)"',t)):
        if re.match(r"(https?:|mailto:|tel:|data:)",h): continue
        f,_,a=h.lstrip("/").partition("#"); f=f.split("?")[0]
        if f in("","./","/"): f=f or p.name; f="index.html" if f in("./","/") else f
        if not (K/f).exists(): b.append("missing "+h)
        elif a and f.endswith("html") and f'id="{a}"' not in (K/f).read_text(): b.append("anchor "+h)
    ext=set(re.findall(r'href="(https?://[^"]+)"',t)); 
    r=re.search(r'name="robots" content="([^"]*)"',t); print(p.name,(r.group(1) if r else "-")[:16],b)
print("dup titles",[v for v in T.values() if len(v)>1],"dup desc",[v for v in D.values() if len(v)>1])
