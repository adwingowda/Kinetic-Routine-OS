# KINETIC // Routine & Placement OS

An interactive, time-aware daily routine, IT placement preparation tracker, and personal lifestyle OS built with **Refractive Liquid Glass UI**, **HTML5 Constellation Physics**, an **8-Segment Orbital Day Dial**, and **Offline PWA Support**.

> **Live App:** [https://kinetic-routine-os.vercel.app](https://kinetic-routine-os.vercel.app)  
> **Repository:** [https://github.com/adwingowda/Kinetic-Routine-OS](https://github.com/adwingowda/Kinetic-Routine-OS)

---

## Key Features

- **Time-Aware 8-Part Living Flow:** Dynamically adapts to your current clock time—highlighting only what is **Live Now** and **Up Next**, while tucking passed morning/afternoon blocks cleanly away.
- **Interactive Orbital Day Clock (SVG):** Clickable 8-segment radial clock showing completed blocks, upcoming sessions, and a live moving progress indicator.
- **Command Palette (`Ctrl + K`):** Spotlight-style modal with keyboard arrow navigation to jump views, control the focus timer, toggle ambient soundscapes, switch themes, or export backups.
- **Focus Timer + Synthesized Soundscape:** Circular SVG countdown timer with **Web Audio API** synthesized ambient audio (*Rain*, *Deep Hum*, *Cafe Noise*), animated equalizer bars, completion chime, and browser notifications.
- **DevOps & IT Placement Syllabus Matrix:** Dedicated progress ring for **Tutedude DevOps** plus interactive checklists for **DSA, Java, SQL & DBMS, Operating Systems, Computer Networks, and Projects & Interview Voice**.
- **Chill, Reading & Sleep Lounge:** Anime episode watchlist (`+1 Ep`), 5-book shelf (`+10 pages`), Substack curiosity log, and a 3-phase circadian sleep reset tracker (`1:00 AM -> 11:30 PM`).
- **Dual Persistence + Multi-User Profiles + 90-Day Streak:** Opens straight into the **Owner** workspace with zero login wall, while letting other users create separate password-protected profiles (`Sign In / Create Account`) with isolated storage and a **28D / 90D Streak Pulse** tracker. Supports **Export / Import JSON** backups + **Copy PA Summary**.
- **Installable PWA:** Includes `manifest.json`, SVG icon, and a Service Worker (`sw.js`) for offline caching.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Semantic HTML5, Modern CSS3 (Liquid Glass, CSS Variables, Grid/Flexbox, Keyframe Motion), Vanilla ES6+ JavaScript |
| **Graphics & Audio** | Custom HTML5 `<canvas>` (Interactive Constellation & Particle FX), Dynamic SVG Gauges & Orbital Dial, Web Audio API |
| **PWA & Storage** | Service Worker (`sw.js`), Web App Manifest (`manifest.json`), `localStorage` + JSON Backup Export/Import |
| **Local Dev Server** | Python 3 `ThreadingHTTPServer` (`dashboard/server.py`) with JSON file persistence |
| **Hosting** | Vercel Static Deployment (`dashboard/vercel.json`) |

---

## Project Structure

```text
my_routine/
├── dashboard/
│   ├── index.html        # App shell, HUD, Ctrl+K command palette & 3 views
│   ├── styles.css        # Liquid glass, themes (Violet/Cyan/Sunset) & macOS dock
│   ├── app.js            # Time-aware 8-part engine, canvas FX, audio & state sync
│   ├── server.py         # Optional zero-dependency Python server for local JSON sync
│   ├── manifest.json     # PWA manifest
│   ├── sw.js             # Offline-first service worker
│   ├── icon.svg          # App icon
│   └── vercel.json       # Vercel routing & cache headers
├── weekly_blueprint.md   # 8-part schedule & Mon-Sun subject rotation
├── roadmap_tracker.md    # Placement & DevOps syllabus checklist
├── daily_log.md          # Daily PA check-in template
├── PA_GUIDE.md           # Core habits & circadian sleep reset guide
├── launch_dashboard.bat  # One-click Windows local launcher
└── vercel.json           # Root Vercel rewrite config for clean / deployment
```

---

## Run Locally

### Option 1: One-Click (Windows)
Double-click `launch_dashboard.bat` — starts the local Python server with file-backed persistence and opens `http://127.0.0.1:8765`.

### Option 2: Terminal
```bash
cd dashboard
python server.py
# Open http://127.0.0.1:8765
```

---

## Deploy to Vercel

Deploy the `dashboard/` directory directly:
```bash
cd dashboard
npx vercel --prod
```
Or connect this repository in Vercel and set **Root Directory** to `dashboard` (no build command required).
