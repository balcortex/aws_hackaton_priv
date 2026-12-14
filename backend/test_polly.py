from io import BytesIO
import json
from unittest.mock import Mock
from xml.etree import ElementTree

import pytest
from botocore.exceptions import ReadTimeoutError

from backend import polly


def parse_ssml(text):
    # Polly recognizes its own prefix implicitly. ElementTree needs a binding.
    return ElementTree.fromstring(text.replace("<speak>", '<speak xmlns:amazon="urn:amazon">', 1))


@pytest.mark.parametrize("samples", [True, False])
def test_assets_match_fixed_catalog_and_voice(samples):
    directory = polly.ROOT / "samples" if samples else polly.GAME / "clips"
    manifest = json.loads((directory / "manifest.json").read_text())
    catalog = polly.catalog(samples)
    assert set(manifest) == set(catalog) == {path.stem for path in directory.glob("*.mp3")}
    for key, (name, line) in catalog.items():
        assert manifest[key]["line"] == line
        params = polly.request(name, line, key=key)
        assert params["VoiceId"] == polly.VOICES[name][0]
        root = parse_ssml(params["Text"])
        effect = root.find("{urn:amazon}effect")
        if name == "Pipo":
            assert effect is not None and effect.get("vocal-tract-length") == "-10%"
        else:
            assert effect is None
        assert "".join(root.itertext()) == line.replace("[", "").replace("]", "")
        assert len(root.findall(".//lang")) == line.count("[")
    # Neither cached playback nor a repeated build should touch AWS.
    factory = Mock()
    polly.prepare(samples, True, factory=factory)
    factory.assert_not_called()


def test_pipo_profiles_preserve_mia_and_slow_down_vocabulary():
    catalog = polly.catalog(False)
    profiles = {
        "hello": ("normal", "+37%", "95%"),
        "success": ("happy", "+40%", "105%"),
        "wake": ("surprised", "+45%", "110%"),
        "find-milk": ("curious", "+39%", "90%"),
        "rest": ("sleepy", "+30%", "75%"),
        "branch": ("mysterious", "+37%", "85%"),
        "repeat": ("teaching", "+37%", "90%"),
        "help": ("encouraging", "+35%", "85%"),
    }
    assert {polly.mood(key) for key in catalog} == set(polly.PIPO_PROFILES)
    for key, (name, line) in catalog.items():
        params = polly.request(name, line, key=key)
        root = parse_ssml(params["Text"])
        prosody = root.find("{urn:amazon}effect/prosody")
        assert params["VoiceId"] == "Mia"
        if key in profiles:
            assert (polly.mood(key), prosody.get("pitch"), prosody.get("rate")) == profiles[key]
        if polly.mood(key) == "teaching":
            assert root.find('.//prosody[@rate="75%"]/lang') is not None
        assert ('name="whispered"' in params["Text"]) == (key == "branch")
        assert ('phonation="soft"' in params["Text"]) == (polly.mood(key) in {"sleepy","encouraging"})
        assert ("<emphasis" in params["Text"]) == (polly.mood(key) == "happy")


def test_no_paid_calls_on_dry_run_or_exhausted_allowance(monkeypatch, tmp_path):
    factory = Mock()
    polly.prepare(directory=tmp_path, factory=factory)
    monkeypatch.setattr(polly, "MAX_CHARACTERS", 1)
    with pytest.raises(ValueError, match="allowance"):
        polly.prepare(generate=True, directory=tmp_path, factory=factory)
    factory.assert_not_called()


def test_reject_unreviewed_text(monkeypatch, tmp_path, capsys):
    monkeypatch.setattr(polly, "GAME", tmp_path)
    (tmp_path / "breakfast.json").write_text('{"wake": "private fixture"}')
    factory = Mock()
    with pytest.raises(ValueError, match="Review"):
        polly.prepare(generate=True, factory=factory)
    factory.assert_not_called()
    assert "private fixture" not in capsys.readouterr().out


def test_failed_audio_is_never_cached(tmp_path):
    client = Mock()
    stream = BytesIO(b"not an MP3" * 100)
    client.synthesize_speech.return_value = dict(AudioStream=stream, ContentType="audio/mpeg")
    with pytest.raises(ValueError, match="Invalid"):
        polly.prepare(True, True, directory=tmp_path, factory=lambda: client)
    assert stream.closed
    client.synthesize_speech.side_effect = ReadTimeoutError(endpoint_url="fixture")
    with pytest.raises(ReadTimeoutError):
        polly.prepare(True, True, directory=tmp_path, factory=lambda: client)
    assert not list(tmp_path.iterdir())
    assert client.synthesize_speech.call_count == 2
