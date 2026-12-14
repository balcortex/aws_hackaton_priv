# Pipalo

Pipalo is a portrait browser game for Spanish-speaking children starting at age three. In the first story, Pipo the puppy needs help making breakfast. A child hears a word, taps a picture, and gives Pipo the food he asked for. Later, another companion can use that word in a new adventure with less Spanish help.

**Local prototype.** Play Pipo's Breakfast in Spanish, discover three English words, find the matching food, choose a breakfast path and give Pipo each item. Practice saying “milk” aloud or tap to continue. Choose a toy and find it back at home. Open **Familia** for local progress, play limits and deletion.

This build has one guest profile stored in IndexedDB. Clearing site data erases progress. The stateless Python API evaluates each trial. Pipo speaks through prerecorded Amazon Polly clips, with browser speech available as a fallback. The private preview can use Bedrock to choose the first Find It word for returning learners and adjust the number of pictures and language in Feed Me. See the [preview configuration](AWS_SETUP.md#4-limit-spending-before-public-traffic) and [release checklist](ROADMAP.md).

## Run locally

Tap the paired-cards icon at home to play Memorama. Match pictures across the two columns and hear the Spanish and English food names. The private Bedrock preview can offer three pairs once the child has answered independently on at least two foods. Two pairs are always available.

Tested with Node.js 24, npm, Python 3.11 and uv. From the repository root in PowerShell, create a local environment and build the game.

```powershell
uv venv --python 3.11
uv pip install -r backend/requirements.txt
npm ci
npm run build
.\.venv\Scripts\python.exe -m uvicorn backend.preview:app --host 127.0.0.1 --port 8787 --no-access-log
```

Open [Pipalo on localhost](http://127.0.0.1:8787). Tap Pipo or the large play triangle to start. Children can follow the pictures and Pipo's voice without reading. With sound muted, matching pictures count as assisted practice. Adults can enable synchronized captions under **Familia → Mostrar subtítulos**. The server must stay running to score choices. No AWS credentials are needed. Rebuild after source changes. The preview serves only the built frontend and API.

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
