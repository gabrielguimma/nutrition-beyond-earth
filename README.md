# NBE — Nutrition Beyond Earth

<p align="center">
  <img src="assets/NBE-Orbita.gif" alt="NBE — Nutrition Beyond Earth" width="100%">
</p>

**How can a crew spot a nutrition gap before the next meal?** NBE turns a two-minute daily check-in into a readiness score, six risk signals and practical options based on the food still on board. Ground Control gives the flight surgeon a view of the whole crew.

[Watch the 30-second demo](https://youtu.be/nSZbeIifT_A) · [Try it locally](#how-to-try-it) · [Explore the screens](#screenshots)

**NASA Space Apps Challenge 2026** · *Create Health Monitoring Software for Astronauts on Space Missions*

**Team NBE** · Gabriel Guimarães · Daniel Marcos · Lucas Pires

> This prototype uses sample data. It is neither a medical device nor an official NASA product. The flight surgeon remains responsible for clinical decisions.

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
  <img src="assets/screenshots/dashboard.gif" alt="NBE Dashboard" width="100%">
</p>

Profile Panel

<p align="center">
  <img src="assets/screenshots/nbe-profile-panel.gif" alt="NBE Profile Panel" width="70%">
</p>

Daily Check-in

<p align="center">
  <img src="assets/screenshots/check-in.gif" alt="NBE Daily Check-in" width="100%">
</p>

Risk Radar

<p align="center">
  <img src="assets/screenshots/risk-radar.gif" alt="NBE Risk Radar" width="100%">
</p>

Act Now

<p align="center">   <img src="assets/screenshots/act-now.gif" alt="NBE Act Now" width="100%"> </p>

Ground Link

<p align="center">
  <img src="assets/screenshots/ground-link.gif" alt="NBE Ground Link" width="100%">
</p>

Ground Control

<p align="center">
  <img src="assets/screenshots/ground-control.gif" alt="NBE Ground Control" width="100%">
</p>

Food Stores

<p align="center">
  <img src="assets/screenshots/food-stores.gif" alt="NBE Food Stores" width="100%">
</p>

## Technology Stack

### Core Technologies
- HTML5
- CSS3
- JavaScript

### Libraries, APIs and data
- Three.js
- NASA DONKI API
- USDA FoodData Central and TACO nutrient data (bundled)

### Data Management
- Browser LocalStorage
- CSV and JSON data export

### Development Tools
- Git and GitHub
- Figma
- Claude (Anthropic) — AI-assisted development and code debugging
- ChatGPT and Codex (OpenAI) — documentation, animation and code organization
- Visual Studio Code

## How to try it
1. [Download the project](https://github.com/gabrielguimma/nutrition-beyond-earth/archive/refs/heads/main.zip), extract it and open `index.html` in your browser.
2. Press **Space** (or tap) on the launch screen.
3. Sign in with a demo PIN: seat 1 → `111`, seat 2 → `222` … seat 6 → `666`. **Ground Control** (seat 7) opens without a PIN.
4. Use **Test → Skip a day / Skip 7 days** to move the mission clock forward. **Reset demo data** (About) restores Day 42.

Data stays in your browser (localStorage). The PINs are a privacy screen for the demo, not real security.

## Architecture

Open `index.html` directly in a browser. It loads the layout from `app.css` and the application logic from `app.js`. No build step or server is required. The app draws charts with SVG and saves demo records in the browser. The 3D profile loads Three.js r128 from a CDN, and space weather uses a cached sample if NASA DONKI is unavailable.

## Use of AI

The team designed the screens in Figma, used generative AI to create the NBE logo and wrote the demo script. The app calculates readiness and risk signals from the rules in `NBE_CONFIG`. Each rule lists its source. No AI model scores crew members or recommends actions at runtime.

- **Claude (Anthropic)** helped the team implement and debug the application and test screens and calculations.
- **ChatGPT and Codex (OpenAI)** helped organize the research, review the wording, revise this README and check its MIT licensing notice. We also used them to animate the banner, capture the demo screens and separate the CSS and JavaScript from the HTML.
- **ElevenLabs** generated the voice-over from the team's script.

## Sources
All references (NASA standards, NASA technical reports, USDA, TACO, analog studies) are listed with links in the app's **About → References** page.

## Team
**Gabriel Guimarães · Daniel Marcos · Lucas Pires**

Three Nutrition undergraduates from Brazil, bringing together complementary backgrounds in Physical Education, Systems Analysis and Development, and Information Technology Management.

**Co-authors**

- Claude (Anthropic)
- Codex (OpenAI)

## Two builds

- **Editable project** — Keep [index.html](index.html), [app.css](app.css) and [app.js](app.js) together. The [original single-file version](https://github.com/gabrielguimma/nutrition-beyond-earth/blob/f6f783ae6f3b9818683fe2d4d2063e75f4e23dba/index.html) is also available.
- **Single-file demo** — [index-protected.html](index-protected.html) bundles the styles and packed JavaScript in one file. Packing makes the code harder to read but provides no security.

## Authorship and license

© 2026 Gabriel Guimarães Lopes Cerqueira Santos, Daniel Marcos Morais de Souza Pinto, and Lucas Silva Pires.

Nutrition Beyond Earth is distributed under the [MIT License](LICENSE).
