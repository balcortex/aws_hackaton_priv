# Pipalo

**Live demo (HTTPS):** https://pipalo.amplify.app

Pipalo is a portrait browser game for Spanish-speaking preschoolers (ages 3–5) learning their first English words with Pipo the puppy. Opening the app goes straight to Pipo in his room — no reading or menus required.

**What works right now:**
- **Direct interactive Pipo room:** Tap Pipo (or turn on the microphone) to explore **23 original flat cartoon SVG animals and fruits**, **8 paintable colors**, **written numerals `1–5`**, and **animated nodding/shaking Pipo Sí/No faces**.
- **Amazon Bedrock (`amazon.nova-lite-v1:0`) as Dialogue & Mood Director:** On each round (`/v1/room/question`), Nova Lite chooses `{kind, item, color, count, motion, mood, style}` strictly validated by Pydantic against the reviewed catalog — never sending raw model prose to the child. Local deterministic fallback keeps gameplay working without AWS credentials.
- **Explicit bilingual teaching & English-only celebrations:** Pipo teaches *"Azul en inglés se dice blue"*, *"Cinco en inglés se dice five"*, etc. Touch and Spanish speech always work warmly; speaking an **English word** out loud unlocks one of **5 full-screen celebrations** (rainbow confetti, fireworks, bubbles, hearts/music, golden star shower) with a pre-reader picture medallion (zero text), corner bursts, Web Audio victory fanfares, and energetic Pipo dance choreography.
- **Continuous turn-gated hands-free voice:** Optional hands-free speech recognition (`es-MX` + English words + phonetic aliases) that pauses with a slashed-mic icon while Pipo speaks — encouraging children to listen to full instructions before answering — and re-opens automatically. Zero audio or transcripts are stored.
- **Amazon Polly narration & lip-sync:** 80+ pre-generated bilingual Polly clips (including all 23 room nouns, 8 colors, `1–5`, and greeting) with Polly speech-mark viseme timelines (`apps/game/clips/timing.json`).
- **Local guest progress:** Stored in IndexedDB on the device; zero cloud persistence for guest profiles. See [AI safety](AI_SAFETY.md), [AWS setup](AWS_SETUP.md), and [the roadmap](ROADMAP.md).

## Run locally

Tested with Node.js 24, npm, Python 3.11 and uv. From the repository root in PowerShell, create a local environment and build the game.

```powershell
uv venv --python 3.11
uv pip install -r backend/requirements.txt
npm ci
npm run build
.\.venv\Scripts\python.exe -m uvicorn backend.preview:app --host 127.0.0.1 --port 8787 --no-access-log
```

Open [Pipalo on localhost](http://127.0.0.1:8787). Tap Pipo or use the microphone button to play. Set `$env:PIPALO_BEDROCK = '1'` before starting Uvicorn to enable live Amazon Nova Lite planning in `us-east-2` (without it, the app uses local fallback planning with zero AWS calls). Rebuild after source changes. The preview serves only the built frontend and API.

For development, run `.\.venv\Scripts\python.exe -m uvicorn backend.main:app --port 8000 --reload --no-access-log` in one terminal and `npm run dev` in another. Vite proxies `/v1` to port 8000. Different origins have separate guest profiles.

### Play on a phone over local Wi-Fi

Build the frontend first. On a trusted network, find the computer's Wi-Fi IPv4 address and prefix, then pass both to the LAN preview. Replace the example address with the current one. Use a Python environment with the backend dependencies installed.

```powershell
Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias,IPAddress,PrefixLength
.\.venv\Scripts\python.exe -m backend.lan 192.168.1.50/24
```

Open `http://192.168.1.50:8787/` on a device connected to the same Wi-Fi, substituting the computer's address. The preview binds only to that address and accepts connections from the specified private subnet. HTTP is unencrypted. Use test data only. The host firewall must allow the Python runtime and the router must allow devices to communicate. Stop a foreground preview with Ctrl+C. Restart it if the computer's address changes.

## Audition and prepare narration

Listen to [Pipo](samples/pipo.mp3), [Luna](samples/luna.mp3) and [Momo](samples/momo.mp3). Only Pipo appears in the playable episode. These voices are prototype candidates pending human review of accent, pacing and age suitability.

Explore [character voices and animation](VOICE.md) for illustrated examples, all eight Pipo profiles, audio samples, the timing pipeline and the implementation checklist for future companions.

The game loads MP3 files on demand with Howler. Replay and ordinary builds make zero Polly requests. If a clip fails, the browser can read the fixed line or the player can continue by touch. The Python API accepts no text for speech synthesis.

Run the optional preparation tools from the repository root. These commands check the local MP3, speech mark and audition caches without AWS access. After reviewing the script and budget, add `--generate` to the applicable commands to make billable calls with the [configured profile](AWS_SETUP.md) in `us-east-2`. Prepare MP3s before speech marks. Each batch has a separate 1,600-character allowance using a conservative UTF-8 estimate with SDK retries disabled. This limit does not track cumulative spending.

```powershell
.\.venv\Scripts\python.exe -m backend.polly
.\.venv\Scripts\python.exe -m backend.speech_marks
.\.venv\Scripts\python.exe -m backend.polly --samples
```

Keep dialogue in [the breakfast catalog](apps/game/breakfast.json). Square brackets mark English inserts. Review script changes before updating the pinned catalog digest in [the generator](backend/polly.py). It uses SHA-256 of Python's `json.dumps(lines, sort_keys=True).encode()`. Review regenerated audio and commit each changed MP3 with its manifest. Rebuild before previewing. Never substitute user or model text.

## Check the build

Use the activated virtual environment for the schema generator and browser tests. Playwright uses installed Chrome and starts test servers on ports 8031 and 5180.

```powershell
.\.venv\Scripts\Activate.ps1
python -m pytest -q
npm run types
npm test
npm run build
npm run test:e2e
```

The artwork is original inline SVG. The browser animates individual layers with CSS and GSAP. Fredoka and Nunito are bundled locally via Fontsource. Keep the font licenses with redistributed assets.

## Project guide

| Decision | Where to look |
| --- | --- |
| Live AWS services, request flow, and redeploy steps | [Current architecture](CURRENT_ARCHITECTURE.md) |
| Who plays, what guests can do, and how parents stay in control | [Product requirements](PRD.md) |
| What happens on each tap and how the stories branch | [Game design](GAME_DESIGN.md) |
| How Pipalo distinguishes recognition from mastery | [Learning engine](LEARNING_ENGINE.md) |
| Which words and audio can reach a child | [AI safety and privacy](AI_SAFETY.md) |
| How characters look, move, and sound | [Design system](DESIGN_SYSTEM.md) |
| How dialogue, mouth shapes, gestures and objects stay in sync | [Character voice and animation](VOICE.md) |
| How browser, Python services, and AWS fit together | [Architecture](ARCHITECTURE.md) |
| How to prepare a new account and control spend | [AWS setup](AWS_SETUP.md) |
| What to build, test, and submit first | [Roadmap](ROADMAP.md) |
| How to work in this repository | [Contributor instructions](AGENTS.md) |

## Hackathon

The original [challenge](reto.md) and [rules](reglas.md) stay in Spanish. Project documentation and code use English. The interface uses Spanish, with English introduced through play.

Submit by **December 14, 2026 at 23:59 UTC−6**. Keep this development repository private. Publish the reviewed submission in a separate public GitHub repository with its own history, a working demo link, and a presentation video of at most five minutes.

## Adult drawing experiment

Run `python -m backend.art_lab` from the repository root with the backend environment active and the pipalo AWS profile signed in. Open [the local lab](http://127.0.0.1:8791/). Only enter synthetic Spanish object descriptions. The single-model button sends the description to Nova Lite in us-east-2 and uses up to two billable calls, capped at 30 calls per lab process independently of the game. Stop with Ctrl+C when running in the foreground.

Nova Lite drafts an English art brief and generates coordinates, colors and dimensions. Python builds the SVG from validated shapes. There is no vocabulary list, template library or microphone. The lab checks drawing syntax only. Outputs can be misleading or inappropriate. Keep it separate from game routes and child-facing assets. Run `python -m pytest backend/test_art_lab.py` for offline checks.

### Comparing direct SVG generation

Choose **Comparar tres modelos** to send one synthetic noun to Nova Lite, Kimi K2.5 and Qwen3 Coder 480B. This uses three calls from the same lab allowance. Responses are rebuilt using permitted SVG elements and attributes and displayed as images. Live comparisons stay in memory. Visual correctness still needs review.

Run `python -m backend.art_benchmark` to generate missing first attempts for five synthetic prompts (up to 15 paid calls). The benchmark stores private results under `.uv-cache/art/benchmark`. Open [the comparison](http://127.0.0.1:8791/comparison) in the running lab. The three models receive the same text prompt and 2,600-token limit, with default sampling and no retries. The report estimates list costs using input and output counts and the [Ohio price catalog](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonBedrock/current/us-east-2/index.json). It includes incomplete outputs and excludes credits. Latency measures the call to Bedrock, excluding browser rendering.

### Kimi style reference test

Use **Kimi con y sin referencia** in the local lab for a fresh pair of calls. Both requests use the same subject and token limit. The second includes the [Pipo teaching screenshot](docs/voice/teaching.png) and a direction to borrow only its illustration style. Never use screenshots of child sessions. Run `python -m backend.art_benchmark --reference` for up to five additional calls and [open the saved comparison](http://127.0.0.1:8791/reference). Saved comparisons reuse the original text-only benchmark. Each cell represents one attempt, so differences can reflect sampling or service load.
