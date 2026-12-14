"""Build a clean Linux x86_64 Lambda bundle for backend.main.handler."""
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "infra" / ".lambda_build"

if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir(parents=True)

subprocess.run(
    [
        "uv",
        "pip",
        "install",
        "--target",
        str(OUT),
        "--python-platform",
        "x86_64-manylinux2014",
        "--python-version",
        "3.11",
        "--only-binary",
        ":all:",
        "fastapi>=0.115,<1",
        "pydantic>=2.10,<3",
        "mangum>=0.19,<1",
    ],
    check=True,
)

# Copy only runtime backend modules and the reviewed room catalog.
backend_dst = OUT / "backend"
backend_dst.mkdir()
for name in ("__init__.py", "main.py", "planner.py", "room_speech.py"):
    shutil.copy2(ROOT / "backend" / name, backend_dst / name)

catalog_dst = OUT / "apps" / "game"
catalog_dst.mkdir(parents=True)
shutil.copy2(ROOT / "apps" / "game" / "room-questions.json", catalog_dst / "room-questions.json")

print(f"Lambda bundle ready in {OUT}")
