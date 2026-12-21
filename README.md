# NBE — Nutrition Beyond Earth

<p align="center">
  <img src="assets/NBE-Orbita.gif" alt="Nutrition Beyond Earth orbital mission banner" width="100%">
</p>

**What can a readiness score of 82 hide?** In the sample mission, Alex Vance scores 82 out of 100. His overall status is **OK**, yet low appetite and menu fatigue trigger an **Act** signal. NBE lets a crew member trace that signal to the daily check-in and consider a change for the next meal. Ground Control can see whether the food on board will support those choices.

**NASA Space Apps Challenge 2026** · *Create Health Monitoring Software for Astronauts on Space Missions*  
**Team NBE** · Gabriel Guimarães · Daniel Marcos · Lucas Pires

[Launch the demo](https://gabrielguimma.github.io/nutrition-beyond-earth/) · [Watch the 30-second video](https://youtu.be/nSZbeIifT_A) · [Try the example](#how-to-try-it) · [Explore the screens](#screenshots) · [Use of AI](#use-of-ai)

> This educational prototype uses sample data. It is neither a medical device nor an official NASA product. Clinical decisions remain with the flight surgeon. Use fictional records only.

## How to try it

1. [Open NBE](https://gabrielguimma.github.io/nutrition-beyond-earth/) and press **Space** or tap the launch screen.
2. Choose **Dr. Alex Vance** and enter `111`. On a fresh demo, the mission is on Day 42. The dashboard shows Day 41, the latest completed check-in.
3. Compare **Why this score** with **Risk Radar**. Select the **Mind** signal to open **Act Now** and see the suggested change.
4. Sign out and open **Ground Control** without a PIN. Choose **Food Stores** to inspect the supply forecast or **Ground Link** to export records.

The second sample profile, **Cmdr. Maya Reyes**, uses `222`. The demo supports up to six crew seats. **Test → Skip a day** and **Skip 7 days** advance the mission clock. **About → Reset demo data** restores the sample mission and clears local changes.

## What it does

### Crew · From a daily entry to a decision

A two-minute check-in records meals, fluids, exercise, sleep, mood, appetite and perceived fatigue on the Samn–Perelli scale. The body check adds resting heart rate, symptoms and warning signs. Crew members can see how each component affects their score and compare the last seven days.

[![Alex’s dashboard shows 82, Risk Radar flags appetite, and Act Now offers a response](assets/tours/crew.gif)](assets/tours/crew.gif)

### Ground Control · From crew records to supply planning

The ground team can review the crew together, inspect signals for each person and plan resupply. Each logged portion reduces shared inventory. **Food Stores** projects how long supplies will last. **Ground Link** exports daily records as CSV or JSON, with space-weather context and simulated messages from Houston.

[![Ground Control moves from the crew overview to the food supply forecast and record export](assets/tours/ground.gif)](assets/tours/ground.gif)

## How the score works

| Output | Calculation | What to look for |
| --- | --- | --- |
| Crew Readiness | A rounded, weighted mean of up to eight component scores on a 0–100 scale. The default weights are equal. | Open **Why this score** to inspect each contribution. |
| Risk Radar | Separate rules evaluate bone, body mass, hydration, mind, immune and heart signals. Each receives **OK**, **Watch** or **Act**. | A single signal can require attention even when the overall score is high. |
| Act Now | Rules connect flagged signals and supply constraints to suggested actions. | Check which observation triggered each suggestion. |

The eight components are energy balance, protein, bone nutrients, hydration, exercise adherence, sleep, mood and appetite combined, and perceived fatigue. When a component is skipped, such as unrated fatigue, the remaining weights are normalized. The example above illustrates why the dashboard shows both the aggregate and individual signals.

Inspect the [configuration](app.js#L64), [component calculations](app.js#L512), [score](app.js#L544), [signal rules](app.js#L556) and [inventory model](app.js#L931). The weights and thresholds are prototype design choices. Clinical validation remains outside the scope of this demo.

## Screenshots

Expand a group for individual animations. The still images open separately for closer inspection.

<details>
<summary><strong>01 · Crew profile and daily check-in</strong></summary>

### Profile panel

<img src="assets/screenshots/nbe-profile-panel.gif" alt="Crew member profile and 3D body view" width="70%">

### Daily check-in

[![Daily check-in with meal selection and intake tracking](assets/screenshots/check-in.gif)](assets/screenshots/03-check-in.png)

</details>

<details>
<summary><strong>02 · Dashboard, Risk Radar and Act Now</strong></summary>

### Dashboard

[![Readiness breakdown and seven-day trend](assets/screenshots/dashboard.gif)](assets/screenshots/01-dashboard.png)

### Risk Radar

[![Six signals ordered by urgency](assets/screenshots/risk-radar.gif)](assets/screenshots/02-risk-radar.png)

### Act Now

[![Actions grouped by signal and food availability](assets/screenshots/act-now.gif)](assets/screenshots/04-act-now.png)

</details>

<details>
<summary><strong>03 · Ground Control, Food Stores and Ground Link</strong></summary>

### Ground Control

[![Crew overview with individual status cards](assets/screenshots/ground-control.gif)](assets/screenshots/06-ground-control.png)

### Food Stores

[![Inventory forecast and resupply planning](assets/screenshots/food-stores.gif)](assets/screenshots/07-food-stores.png)

### Ground Link

[![Mission records, messages and data export](assets/screenshots/ground-link.gif)](assets/screenshots/05-ground-link.png)

</details>

## Technology stack

| Language | Source | Responsibility |
| --- | --- | --- |
| **HTML5** | [index.html](index.html) | Launch screen, navigation and application shell |
| **CSS3** | [app.css](app.css) | Responsive layout, typography, color and motion |
| **JavaScript** | [app.js](app.js) | Check-ins, scoring, SVG charts, inventory, local storage and exports |

## Architecture

The application runs in the browser. Each check-in updates the local roster and shared inventory. The dashboard and Ground Control read from that browser’s records. To move records between devices, export them from Ground Link. Demo PINs only separate views. Anyone with access to browser storage can inspect the records.

The 3D profile loads Three.js r128 from a CDN. The app requests space-weather events from NASA DONKI and labels cached data when the live service is unavailable. Menu nutrient values are bundled with the application.

### Two builds

- **Editable project** — [Download the repository](https://github.com/gabrielguimma/nutrition-beyond-earth/archive/refs/heads/main.zip), extract it and open `index.html` beside `app.css` and `app.js`. No build step or local server is required.
- **Single-file demo** — [index-protected.html](index-protected.html) packages the styles and JavaScript together. Packing offers no security. The [original single-file source](https://github.com/gabrielguimma/nutrition-beyond-earth/blob/f6f783ae6f3b9818683fe2d4d2063e75f4e23dba/index.html) is preserved in the project history.

## Sources

Open **About → References** for the full bibliography. NASA-STD-3001 and JSC-67378 informed the project. The team compared the prototype rules with published ISS findings by Zwart et al. (2014) and Smith et al. (2012). The menu draws on Artemis II food selections, with nutrient values from USDA FoodData Central and TACO.

## Use of AI

We designed the screens in Figma, wrote the demo script and used generative AI for the NBE logo. The application calculates scores and selects actions through JavaScript rules in `NBE_CONFIG` and related functions. No AI model evaluates crew members at runtime.

- **Claude (Anthropic)** helped implement and debug the application and test screens and calculations.
- **ChatGPT and [Codex](https://github.com/codex) (OpenAI)** helped organize research, review the wording and MIT notice, separate CSS and JavaScript from HTML, and revise this README. Codex also helped animate the banner and record the crew and ground walkthroughs.
- **ElevenLabs** generated the voice-over from our script.

## Team

**Gabriel Guimarães · Daniel Marcos · Lucas Pires**

We are three Nutrition undergraduates from Brazil with complementary backgrounds in Physical Education, Systems Analysis and Development, and Information Technology Management.

**AI co-authors credited in the commit history** · Claude (Anthropic) and Codex (OpenAI)

## Authorship and license

© 2026 Gabriel Guimarães Lopes Cerqueira Santos, Daniel Marcos Morais de Souza Pinto, and Lucas Silva Pires.

Nutrition Beyond Earth is distributed under the [MIT License](LICENSE).
