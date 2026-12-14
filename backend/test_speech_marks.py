from io import BytesIO
import json
from shutil import copytree
from unittest.mock import Mock

import pytest
from botocore.exceptions import ReadTimeoutError

from backend import polly, speech_marks


def test_timelines_are_complete_and_current():
    folder = polly.GAME / "clips"
    tracks = json.loads((folder / "timing.json").read_text())
    catalog = polly.catalog(False)
    assert tracks.keys() == catalog.keys()
    for key, track in tracks.items():
        line = catalog[key][1].replace("[", "").replace("]", "")
        assert len(track["words"]) == len(line.split())
        assert track["mood"] == polly.mood(key)
        assert track["visemes"][-1][1] == "sil"
    factory = Mock()
    speech_marks.prepare(True, factory=factory)
    factory.assert_not_called()


def test_grouped_words_accented_offsets_and_pauses():
    line = "¿Dónde está?"
    text = '<speak>¿Dónde está?<break time="140ms"/></speak>'
    value = "Dónde está"
    start = text.encode().index(value.encode())
    rows = [
        dict(time=8, type="word", start=start, end=start+len(value.encode()), value=value),
        dict(time=8, type="viseme", value="t"),
        dict(time=500, type="word", value='<break time="140ms"/>'),
    ]
    data = "\n".join(map(json.dumps, rows)).encode()
    assert speech_marks.parse_marks(data, text, line) == {"words": [8, 8], "visemes": [[8, "t"]]}
    with pytest.raises(ValueError):
        speech_marks.parse_marks(data, text, "¿Qué sigue?")


def test_missing_timelines_fail_closed(tmp_path, monkeypatch, capsys):
    folder = copytree(polly.GAME / "clips", tmp_path / "clips")
    index = folder / "timing.json"
    index.write_text("{}")
    client = Mock()
    stream = BytesIO(b'{"time":-1,"type":"viseme","value":"sensitive fixture"}')
    client.synthesize_speech.return_value = dict(AudioStream=stream, ContentType="application/x-json-stream")
    with pytest.raises(ValueError):
        speech_marks.prepare(True, directory=folder, factory=lambda: client)
    assert stream.closed
    assert "sensitive fixture" not in capsys.readouterr().out
    client.synthesize_speech.side_effect = ReadTimeoutError(endpoint_url="fixture")
    with pytest.raises(ReadTimeoutError):
        speech_marks.prepare(True, directory=folder, factory=lambda: client)
    assert index.read_text() == "{}"
    monkeypatch.setattr(polly, "MAX_CHARACTERS", 1)
    with pytest.raises(ValueError, match="allowance"):
        speech_marks.prepare(True, directory=folder, factory=lambda: client)
    (folder / "rest.mp3").write_bytes(b"stale audio")
    with pytest.raises(ValueError, match="MP3"):
        speech_marks.prepare(True, directory=folder, factory=lambda: client)
    assert client.synthesize_speech.call_count == 2
