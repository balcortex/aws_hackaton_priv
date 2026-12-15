# Current Architecture (Live AWS Deployment)

This document describes **only what is currently built and deployed** for Pipalo, separating live AWS services from browser-side features and planned future work.

## Request flow

```mermaid
flowchart LR
  Browser["Child's Phone / Browser<br/>(TypeScript + Inline SVGs + GSAP + Web Audio)"]
  Amplify["AWS Amplify Gen 3<br/>(pipalo.amplify.app · CloudFront + Managed WAF)"]
  APIGW["Amazon API Gateway<br/>(HTTP API · 3 rps / burst 6 · us-east-2)"]
  Lambda["AWS Lambda<br/>(Python 3.11 FastAPI + Mangum · us-east-2)"]
  Bedrock["Amazon Bedrock<br/>(amazon.nova-lite-v1:0 · us-east-2)"]
  Polly["Amazon Polly<br/>(Live SSML + Build-time MP3 · us-east-2)"]

  Browser -- "HTTPS /*" --> Amplify
  Browser -- "HTTPS POST /v1/* (CORS)" --> APIGW
  APIGW --> Lambda
  Lambda -- "Constrained JSON plan" --> Bedrock
  Lambda -- "Validated template IDs" --> Polly
```

## The live AWS services (`us-east-2`)

1. **AWS Amplify Gen 3 — Managed Frontend Hosting, CDN & WAF (`https://pipalo.amplify.app`)**
   - Builds and serves the `1.50 MB` Vite bundle (`index.html`, JS/CSS, fonts, and 80+ pre-generated Polly MP3 clips) over global HTTPS (powered by CloudFront) with managed AWS WAF enabled by default and atomic zero-downtime deployments.
   - Injects `VITE_API_BASE` at build time so the browser calls the live API Gateway endpoint cleanly over HTTPS.

2. **Amazon API Gateway (HTTP API) — The Speed Limit (`us-east-2`)**
   - Exposes `/v1/*` (`GET /v1/health`, `POST /v1/room/question`, `POST /v1/room/speech`, `POST /v1/attempts`) to Lambda.
   - Enforces route throttling (`3 requests/sec`, `burst 6`) to protect the project budget from public traffic spikes.

3. **AWS Lambda — The Safety Referee (`us-east-2`)**
   - Runs the stateless Python 3.11 FastAPI app (`backend.main.handler` via `Mangum`) on demand with CORS restricted to `https://*.amplify.app` and zero always-on server cost.
   - Validates every Bedrock response and Polly speech request strictly with Pydantic against the reviewed catalog (`apps/game/room-questions.json`) and falls back safely on any invalid output, timeout, or budget limit.
   - Least-privilege IAM role: allowed only `bedrock:InvokeModel` on `amazon.nova-lite-v1:0`, `polly:SynthesizeSpeech`, and CloudWatch Logs. Stores zero child data.

4. **Amazon Bedrock (`amazon.nova-lite-v1:0`) — The Game Director (`us-east-2`)**
   - On each round (`POST /v1/room/question`), chooses `{kind, item, color, count (1–5), motion, mood, style}` from the rotated pool of approved options.
   - Never generates free-form text for the child; all spoken phrases come from human-reviewed Spanish/English templates.

5. **Amazon Polly — Pipo's Voice Actor (`us-east-2`)**
   - **Live safe synthesis (`POST /v1/room/speech`):** Lambda accepts only validated catalog template IDs (`template`, `item`, `color`, `count`, `style`, `en_word` — zero free text, returning `422` on untrusted input), builds Pipo's bilingual SSML (`Mia`, `pitch="+14%"`, slower `<lang xml:lang="en-US">` English inserts), and streams MP3 audio from Polly (cached per-session in the browser).
   - **Pre-generated clips & viseme timing:** 80+ pre-generated MP3 clips + speech-mark timelines (`apps/game/clips/timing.json`) bundled directly in the static frontend.

*(Legacy static mirror: an S3 private bucket + CloudFront OAC distribution also exists from the initial prototype via `infra/deploy.py`; `https://pipalo.amplify.app` is the primary production URL.)*

## What runs in the browser (zero backend cost or data transfer)

- **Original flat cartoon SVG art & animations:** Pipo, room scenery, 23 paintable animals/fruits, written numerals `1–5`, 2.5D nodding/shaking Pipo Sí/No faces, and 5 full-screen English-only celebrations (confetti, fireworks, bubbles, hearts/music, star shower).
- **Continuous turn-gated hands-free voice (`apps/game/voice.ts`):** Uses the browser's built-in `SpeechRecognition` API (`es-MX` + English words + phonetic aliases). Automatically pauses with a muted mic icon whenever Pipo speaks and re-opens afterward. Zero audio or transcripts leave the browser to our backend.
- **Guest progress:** Stored locally in IndexedDB on the device.

## Planned (not yet wired)

- **Amazon Transcribe** — cross-browser speech fallback (e.g. Firefox) after privacy/consent review.
- **Amazon Cognito & Amazon DynamoDB** — optional parent sign-in and multi-device family sync (preserving guest parity).

## Redeploying

```powershell
# Frontend (AWS Amplify Gen 3 -> https://pipalo.amplify.app)
aws amplifygen3 deploy -e production

# Backend (AWS Lambda + API Gateway)
.\.venv\Scripts\python.exe infra/bundle_lambda.py
.\.venv\Scripts\python.exe infra/deploy.py
```
