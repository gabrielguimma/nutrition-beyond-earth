# NBE — Nutrition Beyond Earth
<p align="center">
  <img src="assets/nbe-logo.gif" alt="NBE — Nutrition Beyond Earth" width="760">
</p>

Health monitoring for astronauts, built from nutrition outward.
NASA Space Apps Challenge 2026 · Challenge: *Create Health Monitoring Software for Astronauts on Space Missions* · Team NBE.

> DEMO — test build with sample data only. Not a medical device and not an official NASA product.
> NBE supports, not replaces, the flight surgeon.

**Team NBE:** Gabriel Guimarães · Daniel Marcos Pinto · Lucas Pires

**Demo video (30 s):** (https://youtu.be/nSZbeIifT_A)

## What it does
- **Two-minute check-in:** meals from the NASA Artemis II crew menu (nutrients from USDA FoodData Central and TACO), fluids, exercise, sleep, mood, fatigue (Samn-Perelli) and a body check (resting heart rate, symptoms, warning signs).
- **Crew Readiness Score (0–100):** transparent, weighted rules based on NASA-STD-3001 and JSC-67378.
- **Risk Radar:** six risk signals (bone, body mass, hydration, mind, immune, heart) with OK / Watch / Act states. Risk signals, never diagnosis.
- **Act Now:** a concrete on-board action for every signal.
- **Ground Link:** structured daily records (CSV / JSON) tagged with NASA DONKI space-weather events; messages from Houston.
- **Ground Control:** whole-crew overview for the flight surgeon and ground team.
- **Food Stores:** ship-wide inventory that counts itself down from the check-ins, with days of supply and resupply planning.
- **Checked against NASA flight data:** the rules are compared with published ISS results (Zwart et al. 2014; Smith et al. 2012).

## Screenshots

Dashboard

<p align="center">
  <img src="assets/screenshots/01-dashboard.png" alt="NBE Dashboard" width="100%">
</p>

Profile Panel

<p align="center">
  <img src="assets/screenshots/nbe-profile-panel.gif" alt="NBE Profile Panel" width="70%">
</p>

Risk Radar

<p align="center">
  <img src="assets/screenshots/02-risk-radar.png" alt="NBE Risk Radar" width="100%">
</p>

Daily Check-in

<p align="center">
  <img src="assets/screenshots/03-check-in.png" alt="NBE Daily Check-in" width="100%">
</p>

Act Now

<p align="center">   <img src="assets/screenshots/04-act-now.png" alt="NBE Act Now" width="100%"> </p>

Ground Link

<p align="center">
  <img src="assets/screenshots/05-ground-link.png" alt="NBE Ground Link" width="100%">
</p>

Ground Control

<p align="center">
  <img src="assets/screenshots/06-ground-control.png" alt="NBE Ground Control" width="100%">
</p>

Food Stores

<p align="center">
  <img src="assets/screenshots/07-food-stores.png" alt="NBE Food Stores" width="100%">
</p>

## Technology Stack

### Core Technologies
- HTML5
- CSS3
- JavaScript

### Libraries & APIs
- Three.js
- NASA DONKI API
- USDA FoodData Central API

### Data Management
- Browser LocalStorage
- CSV and JSON data export

### Development Tools
- Git and GitHub
- Figma
- Claude (Anthropic) — AI-assisted development and code debugging
- Visual Studio Code

## How to try it
1. Open the live link (or download `index.html` and open it in any browser — it also works offline).
2. Press **Space** (or tap) on the launch screen.
3. Sign in with a demo PIN: seat 1 → `111`, seat 2 → `222` … seat 6 → `666`. **Ground Control** (seat 7) opens without a PIN.
4. Use **Test → Skip a day / Skip 7 days** to move the mission clock forward. **Reset demo data** (About) restores Day 42.

Data stays in your browser (localStorage). The PINs are a privacy screen for the demo, not real security.

## Architecture
One HTML file (`index.html`) with the CSS and JavaScript written inside it: no server and no build step. That is why GitHub lists the repository as 100% HTML. SVG charts drawn in code; Three.js (r128, CDN) for the 3D body hologram; NASA DONKI API for space weather (cached sample when offline).

## Use of AI
Health logic uses no AI: every score and signal follows rules stored in `NBE_CONFIG`, each with its source.
Claude (Anthropic) assisted with application development and code debugging; ChatGPT (OpenAI) helped organize information and review texts; Figma was used for the screen design. The NBE logo was developed through a combination of human design decisions and AI-assisted visual creation. The demo video's narration is an AI-generated voice (ElevenLabs), from a script written by the team.

## Sources
All references (NASA standards, NASA technical reports, USDA, TACO, analog studies) are listed with links in the app's **About → References** page.

## Team
Three Nutrition undergraduates from Brazil, bringing together complementary backgrounds in Physical Education, Systems Analysis and Development, and Information Technology Management.

## License
This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Two builds
- `index.html` — Readable source code, intended for studying, reviewing, and editing the application.
- `index-protected.html` — The same application with its JavaScript packed to make the source less readable through View Source. If you prefer to publish the protected build using GitHub Pages, rename this file to `index.html`.

**Note:** No browser-based application can be fully protected against code recovery. Packing only discourages casual copying; it does not provide true encryption or prevent determined users from accessing the code.

## Authorship and license
Team NBE — Gabriel Guimarães, Daniel Marcos, Lucas Pires.
© 2026 Team NBE. All rights reserved. See `LICENSE` — do not copy or redistribute without permission.


