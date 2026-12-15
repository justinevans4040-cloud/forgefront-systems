import base64, pathlib
root=pathlib.Path(__file__).parent
for f in (root/"assets-b64").rglob("*.b64"):
    rel=f.relative_to(root/"assets-b64")
    out=root/str(rel)[:-4]
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(base64.b64decode(f.read_text()))
print("assets decoded")
