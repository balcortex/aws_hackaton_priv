"""Serve the built game and its stateless evaluator on one local port."""
from pathlib import Path

from fastapi.staticfiles import StaticFiles

from .main import app

build = Path(__file__).resolve().parents[1] / "dist"
if not (build / "index.html").is_file():
    raise RuntimeError("Run npm run build before starting backend.preview")
app.mount("/", StaticFiles(directory=build, html=True), name="game")
