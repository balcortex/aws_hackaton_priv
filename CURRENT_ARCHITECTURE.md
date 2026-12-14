# Current Architecture (Live AWS Deployment)

This document describes **only what is currently built and deployed** for Pipalo, separating live AWS services from browser-side features and planned future work.

## Request flow

```mermaid
flowchart LR
  Browser["Child's Phone / Browser<br/>(TypeScript + Inline SVGs + GSAP)"]
  CF["Amazon CloudFront<br/>(Global HTTPS Edge + OAC)"]
  S3["Amazon S3<br/>(Private Bucket · us-east-2)"]
  APIGW["Amazon API Gateway<br/>(HTTP API · 3 rps / burst 6 · us-east-2)"]
  Lambda["AWS Lambda<br/>(Python 3.11 FastAPI + Mangum · us-east-2)"]
  Bedrock["Amazon Bedrock<br/>(amazon.nova-lite-v1:0 · us-east-2)"]
  Polly["Amazon Polly<br/>(Build-time MP3 + Speech Marks · us-east-2)"]

  Browser -- "HTTPS /*" --> CF
  CF -- "Static app + 80+ MP3 clips" --> S3
  Browser -- "HTTPS /v1/*" --> CF
  CF -- "No cache" --> APIGW
  APIGW --> Lambda
  Lambda -- "Constrained JSON plan" --> Bedrock
  Polly -. "Pre-generated clips & viseme timing" .-> S3
```

## The 6 live AWS services

1. **Amazon CloudFront — The Front Door**
   - Serves the game over public HTTPS so mobile browsers allow microphone access and load assets quickly worldwide.
   - Routes `/*` to the private S3 bucket via Origin Access Control (OAC) and `/v1/*` directly to API Gateway with caching disabled (same origin, zero CORS needed).

2. **Amazon S3 — The Storage Box (`us-east-2`)**
   - Stores the built `1.50 MB` frontend bundle (`index.html`, JS/CSS, bundled fonts, and 80+ pre-generated Polly MP3 clips).
   - Fully private (`BlockPublicAccess: ALL`, AES-256 encryption) — only CloudFront OAC can read objects.

3. **Amazon API Gateway — The Speed Limit (`us-east-2`)**
   - Exposes `/v1/*` (`GET /v1/health`, `POST /v1/room/question`, `POST /v1/attempts`, and episode planners) to Lambda.
   - Enforces route throttling (`3 requests/sec`, `burst 6`) to protect the project budget from public traffic spikes.

4. **AWS Lambda — The Safety Referee (`us-east-2`)**
   - Runs the stateless Python 3.11 FastAPI app (`backend.main.handler` via `Mangum`) on demand with zero always-on server cost.
   - Validates every Bedrock response strictly with Pydantic against the reviewed catalog (`apps/game/room-questions.json`) and falls back safely on any invalid output, timeout, or budget limit.
   - Least-privilege IAM role: allowed only `bedrock:InvokeModel` on `amazon.nova-lite-v1:0` and CloudWatch Logs. Stores zero child data.

5. **Amazon Bedrock (`amazon.nova-lite-v1:0`) — The Game Director (`us-east-2`)**
   - On each round (`POST /v1/room/question`), chooses `{kind, item, color, count (1–5), motion, mood, style}` from the rotated pool of approved options.
   - Never generates free-form text for the child; all spoken phrases come from human-reviewed Spanish/English templates.

6. **Amazon Polly — Pipo's Voice Actor (`us-east-2`)**
   - **Live safe synthesis (`POST /v1/room/speech`):** Lambda accepts only validated catalog template IDs (`template`, `item`, `color`, `count`, `style`, `en_word` — zero free text), builds Pipo's bilingual SSML (`Mia`, `-10%` vocal-tract length, slower `<lang xml:lang="en-US">` English inserts), and streams MP3 audio from Polly (cached per-session in the browser).
   - **Pre-generated S3 clips & viseme timing:** 80+ pre-generated MP3 clips + speech-mark timelines (`apps/game/clips/timing.json`) served statically from S3/CloudFront.

## What runs in the browser (zero backend cost or data transfer)

- **Original flat cartoon SVG art & animations:** Pipo, room scenery, 23 paintable animals/fruits, written numerals `1–5`, 2.5D nodding/shaking Pipo Sí/No faces, and 5 full-screen English-only celebrations (confetti, fireworks, bubbles, hearts/music, star shower).
- **Continuous turn-gated hands-free voice (`apps/game/voice.ts`):** Uses the browser's built-in `SpeechRecognition` API (`es-MX` + English words + phonetic aliases). Automatically pauses with a muted mic icon whenever Pipo speaks and re-opens afterward. Zero audio or transcripts leave the browser to our backend.
- **Guest progress:** Stored locally in IndexedDB on the device.

## Planned (not yet wired)

- **Amazon Transcribe** — cross-browser speech fallback (e.g. Firefox) after privacy/consent review.
- **Amazon Cognito & Amazon DynamoDB** — optional parent sign-in and multi-device family sync (preserving guest parity).

## Redeploying

```powershell
npm run build
.\.venv\Scripts\python.exe infra/bundle_lambda.py
.\.venv\Scripts\python.exe infra/deploy.py
```
