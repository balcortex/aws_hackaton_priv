"""Emit the local schema for the TypeScript generator."""
import json

from .main import app

if __name__ == "__main__":
    print(json.dumps(app.openapi()))
