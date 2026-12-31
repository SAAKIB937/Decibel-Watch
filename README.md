# Decibel Watch

**Decibel Watch** is a real-time acoustic and CCTV monitoring web application built with React, TypeScript, Tailwind CSS, Express, and GSAP. It pairs live camera feeds with browser-based audio intensity analysis, configurable decibel thresholds, automated noise-source detection, and CSV audit exports—wrapped in an obsidian-emerald glassmorphic interface.

---

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Quick Start & Setup](#quick-start--setup)
- [Connecting RTSP / IP Cameras](#connecting-rtsp--ip-cameras)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Important Limitations](#important-limitations)
- [Legal, Privacy & Compliance Considerations](#legal-privacy--compliance-considerations)
- [Copyright, Trademarks & Third-Party Licenses](#copyright-trademarks--third-party-licenses)

---

## Features

### 1. Interactive Landing Page
- Animated marketing and product overview page powered by **GSAP** and **ScrollTrigger**.
- Includes an interactive radar hero, floating acoustic formula ambient layer, interactive audio sandbox, pinned how-it-works walkthrough, sound model matrix, specs/compliance section, and direct navigation into the monitoring console and sign-in flow.

### 2. Authentication UI (Sign In / Sign Up)
- Split-screen obsidian-emerald authentication page matching the landing page aesthetic.
- Tabbed **Sign In** and **Sign Up** flows with navigation straight to the dashboard and clean Sign Out return.
- *Note: Authentication is currently client-side demo state (see [Important Limitations](#important-limitations)).*

### 3. Live Monitoring Console (Dashboard)
- Responsive multi-camera grid (`1 / 2 / 4` columns depending on viewport) with resizable cards (`small`, `medium`, `large`).
- Top summary metrics for active cameras, current peak/average decibel readings, and triggered alerts.
- Live **Device Microphone Sensing** strip with an instant SPL meter and visual threshold marker—supports laptop and mobile phone microphones.
- One-click navigation back to the Landing Page from the dashboard header and operator menu.

### 4. Camera Cards & Feed Controls
Each camera card includes:
- **Real-time audio waveform visualizer** color-coded by threshold proximity (emerald = normal, amber = elevated, red = alert exceeded).
- **Live decibel readout** (`dB`, `tabular-nums`) and threshold-breach pulse overlay.
- **Connection health indicator** showing `ONLINE`, `LATENCY`, or `OFFLINE` status.
- **Individual Mute / Unmute toggle** per camera feed (in both the hover header bar and bottom audio readout).
- **Fullscreen viewport toggle** (with `Fullscreen API` support and fixed-viewport fallback for constrained/iframe environments).
- **Grid layout resize toggle** (`small` → `medium` → `large`).
- **Shareable camera link popover** (`/?camera=<id>`) with one-click copy.
- **Remove camera** action.

### 5. Multi-Source Camera Onboarding (`Add Camera`)
Supports five connection workflows:
1. **Mobile App (MJPEG / HLS)** — Stream directly from apps such as *IP Webcam (Android)*, *DroidCam*, or *Alfred Camera* over Wi-Fi, with 1-click sample presets and stream validation.
2. **RTSP / Live Stream** — Supports browser-compatible HLS (`.m3u8`), MJPEG (`/video`, `/mjpeg`, `shot.jpg`), and direct video files (`.mp4`, `.webm`), plus guidance for proxying raw `rtsp://` streams.
3. **Dahua DMSS** — Configuration form for DVR/NVR host, port, username, password, and channel number.
4. **Local / USB Webcam** — Enumerates hardware video input devices, offers live preview before connecting, and falls back gracefully if hardware access is blocked.
5. **QR Code** — Scans live CCTV setup QR codes via camera (`jsQR`) or decodes uploaded QR code images, plus a sample payload loader.

### 6. Automated Noise-Source Detection & Frame Analysis
- When a camera's decibel level meets or exceeds the configured threshold (throttled every 4 seconds), the app captures a frame snapshot and calls `POST /api/analyze-frame`.
- **With `GEMINI_API_KEY` configured:** Uses the `@google/genai` SDK (`gemini-3.6-flash`) to classify whether the noise source is a **human** (matching against a configured name or returning `"Human"`), a **vehicle**, or **unidentified**, returning bounding-box percentages and confidence scores.
- **Without `GEMINI_API_KEY`:** Uses a built-in rule-based fallback so the dashboard remains fully testable offline.
- Renders a floating glassmorphic **`SourceDetectionOverlay`** directly over the feed with bounding box, confidence score, category details, and dismiss controls.

### 7. Vehicle Registration
- Modal workflow to upload a number plate photo and record owner name, contact number, vehicle type, color, model, and notes in the local vehicle store for alert correlation.

### 8. Acoustic Thresholds & Settings
- Adjustable **Noise Alert Threshold** slider (`30 dB` – `100 dB`, default `65 dB`) with a live peak-reading meter bar.
- 1-click **Environment Presets**:
  - `Very Low` (Whisper — `30 dB`)
  - `Quiet Room` (Indoor — `50 dB`)
  - `Standard` (City street — `65 dB`)
  - `High Spike` (Traffic horn — `85 dB`)
- **Microphone Sensitivity** gain multiplier (`0.5x` – `2.0x`).
- Toggles for auto-detection on threshold breach and simulated demo stream fluctuations.
- Reset-to-defaults button.

### 9. Incident Feed & CSV Audit Export
- Real-time **Incident Feed (`AlertPanel`)** listing high-decibel events with timestamps, source classification, acknowledge action, and expandable vehicle details.
- **Download CSV** button (`DownloadReportButton`) exports session decibel measurements, high-decibel alerts, or a live camera snapshot fallback as a timestamped, properly escaped CSV audit file (`Decibel_Watch_Audit_Report_<timestamp>.csv`).

### 10. Standalone Camera Viewer & 404 Page
- Dedicated `?camera=<id>` viewer mode displaying a single camera feed full-screen with a glassmorphic header, `LIVE` indicator, and threshold-aware decibel readout.
- Styled `404` page for unknown routes with a direct link back home.

---

## Requirements

### System Requirements
- **Node.js**: `v18.x` or newer recommended (`v20+` LTS preferred)
- **Package Manager**: `npm` (included with Node.js) or `bun` (a `bun.lock` is present)
- **RAM / Disk**: Standard development machine (2 GB+ free RAM for Vite/Node build)

### Browser & Device Requirements
- Modern evergreen browser: **Chrome**, **Edge**, **Firefox**, or **Safari** (latest versions)
- **Permissions**: Camera and Microphone permissions enabled for webcam feeds, QR scanning, and live SPL monitoring
- **Secure Context**: Browsers require **HTTPS** or `http://localhost` to grant `navigator.mediaDevices.getUserMedia()` access (important when testing on a mobile phone over LAN)

### Optional External Requirements
- **Google Gemini API Key** (`GEMINI_API_KEY`) — Required only if you want server-side AI frame classification in `/api/analyze-frame`.
- **RTSP Proxy** (**MediaMTX**, **go2rtc**, or **FFmpeg + Nginx**) — Required if you want to play raw `rtsp://` CCTV feeds in the browser. See [`RTSP_SETUP_GUIDE.md`](./RTSP_SETUP_GUIDE.md).
- **CORS Headers** — Remote HLS/MJPEG streams must allow cross-origin access (`Access-Control-Allow-Origin: *`) for browser playback and canvas snapshot capture.

---

## Quick Start & Setup

### 1. Clone the Repository
```bash
git clone <YOUR_GIT_URL>
cd decibel-watch
```

### 2. Install Dependencies
Using npm:
```bash
npm install
```
Or using Bun:
```bash
bun install
```

### 3. Configure Environment Variables (Optional)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
If you want AI-powered camera frame analysis, add your key:
```env
GEMINI_API_KEY=your_api_key_here
```
> **Never commit `.env` or expose your `GEMINI_API_KEY` in client-side code.** The key is read strictly on the Express server (`server.ts`).

### 4. Run in Development Mode
```bash
npm run dev
```
This starts the Express server with Vite middleware mounted on:
```text
http://localhost:3000
```

### 5. Build & Run for Production
```bash
npm run build
npm run start
```
- `vite build` bundles the React client into `dist/`.
- `esbuild` bundles `server.ts` into `dist/server.cjs`.
- `npm run start` serves the built app and API routes via Node.js on port `3000` (set `NODE_ENV=production` in your hosting environment).

---

## Connecting RTSP / IP Cameras

Web browsers **cannot natively play raw `rtsp://` streams**. You have two options:

1. **Use an HTTP stream directly** (no proxy needed):
   - Mobile MJPEG: `http://<PHONE_IP>:8080/video` or `/mjpeg`
   - HLS stream: `http://<CAMERA_OR_PROXY>/stream/index.m3u8`
2. **Proxy RTSP to HLS / WebRTC** using **MediaMTX** (recommended), **go2rtc**, or **FFmpeg + Nginx**.

Full step-by-step commands, Docker examples, and CORS troubleshooting are available in [`RTSP_SETUP_GUIDE.md`](./RTSP_SETUP_GUIDE.md).

---

## Environment Variables

| Variable | Required | Where Used | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Optional | Server (`server.ts`) | Google Gemini API key used by `POST /api/analyze-frame` for image classification. If omitted, a local fallback response is returned. |
| `NODE_ENV` | Optional | Server (`server.ts`) | Set to `production` to serve static files from `dist/` instead of mounting Vite dev middleware. |

---

## Available Scripts

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `tsx server.ts` | Starts Express + Vite dev middleware on port `3000` |
| `npm run build` | `vite build && esbuild server.ts ...` | Builds frontend (`dist/`) and server bundle (`dist/server.cjs`) |
| `npm run start` | `node dist/server.cjs` | Runs the compiled production server |
| `npm run lint` | `eslint .` | Checks TypeScript/React code with ESLint |
| `npm run preview` | `vite preview` | Previews the static Vite frontend build (without Express API routes) |

---

## Project Structure

```text
├── server.ts                          # Express server, API routes, Vite dev middleware
├── index.html                         # HTML entry point
├── metadata.json                      # App metadata & frame permissions
├── RTSP_SETUP_GUIDE.md                # Guide for proxying RTSP feeds (MediaMTX/go2rtc/FFmpeg)
├── .env.example                       # Environment variable template
├── tailwind.config.ts                 # Tailwind theme & font configuration
├── vite.config.ts                     # Vite build configuration
└── src/
    ├── App.tsx                        # View routing (Landing, Login, Dashboard, CameraViewer, 404)
    ├── index.css                      # Global theme tokens & obsidian-emerald utility classes
    ├── pages/
    │   ├── Landing.tsx                # GSAP scroll-animated landing page
    │   ├── Login.tsx                  # Sign In / Sign Up page
    │   ├── Dashboard.tsx              # Main monitoring console
    │   ├── CameraViewer.tsx           # Standalone ?camera=<id> viewer
    │   └── NotFound.tsx               # Styled 404 page
    ├── components/
    │   ├── layout/
    │   │   ├── Header.tsx             # Sticky glass dashboard header & operator menu
    │   │   └── PageBackdrop.tsx       # Shared obsidian-emerald grid & ambient glow backdrop
    │   ├── landing/                   # Landing page sections & interactive demos
    │   ├── features/
    │   │   ├── CameraCard.tsx         # Live feed, waveform, health badge, mute/fullscreen/share
    │   │   ├── AddCameraDialog.tsx    # 5-tab camera onboarding modal
    │   │   ├── SettingsDialog.tsx     # Threshold, presets, sensitivity & auto-detect controls
    │   │   ├── RegisterVehicleDialog.tsx # Vehicle & plate registration modal
    │   │   ├── SourceDetectionOverlay.tsx # Bounding box & source identification card
    │   │   ├── AlertPanel.tsx         # Incident feed & alert acknowledgement
    │   │   ├── DownloadReportButton.tsx # CSV audit log exporter
    │   │   └── StatsCard.tsx          # Dashboard metric cards
    │   └── ui/                        # Reusable Radix/shadcn-ui primitives
    ├── hooks/
    │   └── useAudioAnalysis.ts        # Web Audio API real-time decibel calculation
    ├── stores/
    │   ├── authStore.ts               # Client-side auth state
    │   ├── cameraStore.ts             # Cameras, alerts, decibel logs & settings (Zustand)
    │   └── vehicleStore.ts            # Registered vehicles & detections (Zustand)
    └── types/                         # Shared TypeScript definitions
```

---

## API Endpoints

- **`GET /api/health`**
  Returns `{ status: "ok", geminiConfigured: boolean }` to verify server health and whether `GEMINI_API_KEY` is loaded.

- **`POST /api/analyze-frame`**
  Accepts `{ imageBase64, decibel, knownPersonName }` (JSON body up to `10mb`).
  Returns:
  ```json
  {
    "sourceType": "human | vehicle | unidentified",
    "label": "string",
    "personName": "string (optional)",
    "confidence": 90,
    "boundingBox": { "x": 25, "y": 15, "width": 50, "height": 65 }
  }
  ```

---

## Important Limitations

Before deploying Decibel Watch in a real-world production or security environment, note the following:

1. **Client-Side Demo Authentication** — `src/stores/authStore.ts` stores mock/local login state for demo convenience. Replace it with a real backend authentication provider (e.g., OAuth, Firebase Auth, or session-backed database auth) with hashed credentials and server-side access control before exposing the app publicly.
2. **In-Memory / Browser-Local Data** — Cameras, alerts, decibel logs, and vehicle records are managed in client-side Zustand stores and reset or remain local to the browser rather than syncing to a central database.
3. **Simulated Features** —
   - **Number Plate OCR** in `RegisterVehicleDialog` generates a placeholder plate string when an image is uploaded (replace with Tesseract.js or a server-side ANPR model for production).
   - **Dahua DMSS P2P Handshake** in `AddCameraDialog` simulates a handshake response; real DVR/NVR access requires a backend SDK or RTSP-to-HLS proxy.
   - **Acoustic Calibration** — Browser microphones vary widely by hardware, OS gain control, and distance. Reported dB values are approximate software estimates, **not certified Class 1 / Class 2 Sound Level Meter readings**, and should not be used as sole legal evidence for statutory noise fines without calibrated hardware.
4. **No Built-In Encryption at Rest / Audit Signing** — Exported CSV files are plain text and are not cryptographically signed or tamper-evident.
5. **External CDN Dependency** — `CameraCard.tsx` dynamically loads `hls.js` from jsDelivr when needed for `.m3u8` streams and includes fallback stock/demo imagery URLs. Self-host assets if deploying in air-gapped or restricted networks.

---

## Legal, Privacy & Compliance Considerations

> **Disclaimer:** The information below is for general informational purposes only and **does not constitute legal advice**. Consult a qualified attorney in your jurisdiction before deploying any audio, video, or biometric monitoring system.

### 1. Video & Audio Recording Laws
- **Audio Consent (Wiretapping / Eavesdropping Laws):** Recording ambient sound or conversations carries stricter legal rules than silent video in many jurisdictions. Some regions require **one-party consent**, while others require **all-party (two-party) consent** (e.g., California, Florida, Illinois, and several EU countries).
- **Reasonable Expectation of Privacy:** Do not point cameras or microphones into private spaces (restrooms, locker rooms, bedrooms, neighboring private property, or confidential meeting rooms).
- **Notice & Signage:** Many local laws require visible signage notifying individuals that audio/video monitoring and noise logging are in operation, along with contact details for the data controller.

### 2. Data Protection & Privacy Frameworks
If you process video frames, voice/audio spikes, license plates, or personal identities, privacy regulations may apply:
- **GDPR (EU / UK):** Requires a lawful basis (such as legitimate interest with a DPIA), data minimization, purpose limitation, clear retention limits, and honoring subject access/deletion requests.
- **CCPA / CPRA (California) & Similar State Laws:** May classify video footage, audio recordings, license plates, and biometrics as sensitive personal information.
- **Retention & Storage:** Avoid retaining raw snapshots or audio logs longer than necessary for auditing. Implement encrypted transport (HTTPS/TLS), strict access controls, and automatic log purging in production.

### 3. Biometric & Facial Recognition Laws
- The `/api/analyze-frame` prompt supports matching a frame against a named person (`knownPersonName`). In many jurisdictions, **facial recognition and biometric identification are heavily regulated or prohibited**:
  - **Illinois BIPA / Texas CUBI / Washington Biometric Laws (US)** require informed written consent, published retention schedules, and prohibit unauthorized collection or sale of biometric identifiers.
  - **EU AI Act & GDPR Article 9** place strict prohibitions and high-risk compliance obligations on biometric identification and categorization systems.
- **Best Practice:** Disable named face matching unless you have explicit, documented consent and full legal clearance in your operating jurisdiction.

### 4. License Plate Recognition (ANPR / LPR)
- Vehicle number plates are considered **personal data** in many regions (including the EU and parts of North America).
- Verify local municipal, traffic, and HOA laws governing automated plate logging, owner contact storage, and third-party data sharing.

### 5. Third-Party AI & Cloud Data Processing
- When `GEMINI_API_KEY` is enabled, **camera frame snapshots are sent to Google’s Gemini API** for analysis.
- Review the applicable **Google Gemini API Terms of Service** and privacy documentation, ensure your end-user privacy notice discloses cloud image processing, and avoid sending sensitive or legally restricted footage to external APIs unless covered by an appropriate enterprise/data-processing agreement.

### 6. Security & Network Responsibility
- Never expose default CCTV/NVR passwords (`admin/admin123`) or unauthenticated RTSP/HTTP camera streams to the public internet.
- Isolate IP cameras on a dedicated VLAN/local network, require strong unique credentials, and place any proxy (MediaMTX / go2rtc / Nginx) behind authentication and TLS.

---

## Copyright, Trademarks & Third-Party Licenses

### Project Copyright
Decibel Watch does not currently include a separate `LICENSE` file. **All rights are reserved by the repository owner/author by default** until a license file is added. Before distributing or accepting public contributions, choose and add an explicit license (for example, `MIT`, `Apache-2.0`, or a proprietary commercial license).

### Third-Party Trademarks & References
- Product names mentioned in camera integration guides and UI copy—such as **Dahua / DMSS**, **IP Webcam**, **DroidCam**, **Alfred Camera**, **Google Gemini**, **MediaMTX**, **go2rtc**, and **FFmpeg**—are trademarks or registered trademarks of their respective owners. Decibel Watch is **not affiliated with, endorsed by, or sponsored by** any of these companies.

### Demo Media & Imagery
- Placeholder/demo camera feeds reference external photography (e.g., **Unsplash** and CDN-hosted sample images) and public test HLS streams (e.g., Mux / Unified Streaming test streams).
- Replace all external sample streams and demo images with your own licensed media before commercial or production deployment, and verify compliance with each media provider’s terms of use.

### Open-Source Software & Package Licenses
This project depends on third-party packages whose respective licenses apply independently. Key libraries include:

| Package | Purpose | Typical License |
| :--- | :--- | :--- |
| React, React DOM, React Router | Frontend UI & routing | MIT |
| Vite, Tailwind CSS, TypeScript | Build tooling & styling | MIT |
| Express | Backend HTTP server | MIT |
| Radix UI / shadcn-ui / Lucide React | Accessible UI primitives & icons | MIT |
| Zustand | State management | MIT |
| HLS.js | In-browser HLS video playback | Apache-2.0 |
| jsQR | Client-side QR code decoding | Apache-2.0 |
| `@google/genai` | Gemini API SDK | Apache-2.0 |
| **GSAP** | Scroll & timeline animations | **Standard GreenSock License** (verify commercial terms on [gsap.com](https://gsap.com/licensing/) if charging end users for access to the site/app) |

*Note: Always audit `package.json` and generated license notices with a tool like `license-checker` before commercial distribution, as this repository contains additional installed packages (e.g., Three.js, Recharts, Chart.js, Leaflet, jsPDF, xlsx) that carry their own license terms.*
