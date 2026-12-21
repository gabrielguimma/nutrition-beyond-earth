# NBE — Nutrition Beyond Earth

<p align="center">
  <img src="assets/NBE-Orbita.gif" alt="Nutrition Beyond Earth orbital mission banner" width="100%">
</p>

**Nutrition Beyond Earth (NBE)** is a browser-based prototype built by three Nutrition undergraduates for the **2026 NASA Space Apps Challenge**. How can a crew spot a nutrition problem and choose a response while waiting for a reply from Earth?

[Launch the demo](https://gabrielguimma.github.io/nutrition-beyond-earth/) · [Watch the 30-second video](https://youtu.be/nSZbeIifT_A) · [Astrofeed submission](https://www.spaceappschallenge.org/2026/find-a-team/astrofeed/?tab=project)

**Team NBE** · Gabriel Guimarães · Daniel Marcos · Lucas Pires  
**Challenge** · *Create Health Monitoring Software for Astronauts on Space Missions*  
**Built with** · HTML5, CSS3, JavaScript, SVG, Three.js and NASA DONKI

> This student project uses simulated crew records. It is neither a medical device nor an official NASA product. Use fictional records only.

[Use of AI](#use-of-ai) · [NASA API](#nasa-api) · [Try the example](#how-to-try-it) · [Score calculation](#how-the-score-works) · [Reproducibility](#reproducibility-and-limitations) · [Screenshots](#screenshots) · [References](#references) · [Technology Stack](#technology-stack) · [Team](#team)

## Use of AI

We selected the indicators, designed the screens in Figma and wrote the demo script. Claude helped implement and debug the application and test calculations. ChatGPT and Codex helped organize research, translate and review text, and prepare the documentation. Codex also helped separate the styles and JavaScript from the HTML, animate the banner and capture the walkthroughs. We used generative AI for the logo and ElevenLabs for narration.

**At runtime**, the browser calculates readiness and selects suggestions using [explicit JavaScript rules](app.js#L496-L667). No AI model evaluates the crew or receives check-ins.

## NASA API

The [DONKI integration](app.js#L690-L708) requests solar flares (`FLR`) and solar energetic particle events (`SEP`) by date. The request contains a date range and an API key. Crew records stay in the browser unless a user exports or shares them.

If the request fails, NBE loads illustrative events and labels them as a cached sample. Check `space_weather.source` in JSON or `space_weather_source` in CSV before analyzing an export. Space weather adds context and has no weight in the readiness score.

## Case study

**What can a score of 82 hide?** In the sample mission, Alex Vance’s overall status is **OK**. Low appetite and menu fatigue still trigger **Mind → Act**. The interface shows the two observations behind that alert and offers a food choice for the next meal. Ground Control can check whether the shared inventory supports that choice.

The design keeps three outputs separate. The **score** summarizes the day, **Risk Radar** surfaces individual concerns, and **Act Now** turns a flagged concern into a task. A reviewer can trace the same case from the dashboard to the exported record.

## How to try it

1. [Open NBE](https://gabrielguimma.github.io/nutrition-beyond-earth/) and press **Space** or tap the launch screen.
2. Choose **Dr. Alex Vance** and enter `111`. On a fresh demo, the mission is on Day 42. The dashboard shows Day 41, the latest completed check-in.
3. Compare **Why this score** with **Risk Radar**. Select the **Mind** signal to open **Act Now** and see the suggested change.
4. Sign out and open **Ground Control** without a PIN. Choose **Food Stores** to inspect the supply forecast or **Ground Link** to export records.

The second sample profile, **Cmdr. Maya Reyes**, uses `222`. The demo supports up to six crew seats. **Test → Skip a day** and **Skip 7 days** advance the mission clock. **About → Reset demo data** restores the sample mission and clears local changes.

## What it does

### Crew · From a daily entry to a decision

A daily check-in records meals, fluids, exercise, sleep, mood, appetite and perceived fatigue on the Samn–Perelli scale. The body check adds resting heart rate, symptoms and warning signs. Crew members can see how each component affects their score and compare the last seven days.

[![Alex’s dashboard shows 82, Risk Radar flags appetite, and Act Now offers a response](assets/tours/crew.gif)](assets/tours/crew.gif)

### Ground Control · From crew records to supply planning

The ground team can review the crew together, inspect signals for each person and plan resupply. Each logged portion reduces shared inventory. **Food Stores** projects how long supplies will last. **Ground Link** exports daily records as CSV or JSON, with space-weather context and simulated messages from Houston.

[![Ground Control moves from the crew overview to the food supply forecast and record export](assets/tours/ground.gif)](assets/tours/ground.gif)

## How the score works

[![Day 41 breakdown. Energy 98.18, protein 87.39, bone nutrients 100, hydration 100, exercise 100, sleep 75, mood and appetite 35, fatigue 60. The result rounds to 82.](assets/diagrams/readiness.svg)](assets/diagrams/readiness.svg)

The project submission describes the eight-component weighted average. The chart reproduces the **sample Day 41 record** using the application’s default settings. It shows simulated data, separate from the published ISS observations discussed below.

### From a check-in to 82/100

1. **Set the targets.** The [profile and activity calculation](app.js#L503-L511) gives Alex 3,038 kcal, 93.6 g protein, 1,000 mg calcium and 2,500 mL fluid for this sample day.
2. **Score each component** from 0 to 100. Divide each active weight by the sum of active weights. With eight equal weights, a perfect component contributes 12.5 points.
3. **Add the contributions and round once.** The app uses full precision. The chart rounds individual values for display.

$$
S = \operatorname{round}\left(\frac{\sum_{i \in A} w_i s_i}{\sum_{i \in A} w_i}\right)
$$

Here, **A** contains the components scored that day, **s** is a component score and **w** is its configured weight. Alex’s eight values total approximately **655.5745**. Dividing by eight gives **81.9468**, which rounds to **82**. The default [display bands](app.js#L124) are **OK** (80–100), **Watch** (60–79) and **Act** (0–59).

<details>
<summary><strong>Reproduce all eight component calculations</strong></summary>

The inputs below come from the initial **Dr. Alex Vance → Day 41** record. Ratios for protein, calcium, fluids and exercise are capped at 1. These are software defaults for a demonstration.

| Component | Day 41 input and rule | Score |
| --- | --- | ---: |
| Energy balance | 2,864 ÷ 3,038 = 94.27%. The 95–110% band earns 100. Subtract 2.5 points per percentage point outside it, down to zero. | 98.18 |
| Protein | 100 × 81.8 g ÷ 93.6 g | 87.39 |
| Bone nutrients | Calcium reaches its cap at 1,000 mg (1,342 mg logged), earning 50 points. The vitamin D checkbox earns 50 more. | 100 |
| Hydration | 100 × 2,500 mL ÷ 2,500 mL | 100 |
| Exercise | 60 × (90 ÷ 90 resistance minutes) + 40 × (60 ÷ 60 aerobic minutes) | 100 |
| Sleep | 100 × 6 h ÷ 8 h, capped at 100 | 75 |
| Mood and appetite | Mood 3/5 earns 25. Appetite 2/5 is one step from normal and earns 25. Menu fatigue subtracts 15. | 35 |
| Perceived fatigue | Ratings 1–2 earn 100. Each step above 2 removes 20. A rating of 4/7 earns 60. | 60 |

**Change one input.** Eight hours of sleep instead of six add 25 ÷ 8 = 3.125 points to the unrounded mean. The result becomes **85**. Appetite and menu fatigue still trigger **Act**.

**Skip two components.** With a scheduled rest day and no fatigue rating, the same record has six active components. Exercise and fatigue leave both the numerator and denominator. The result becomes **83**. This change reflects which measures were included.

</details>

<details>
<summary><strong>From a signal to an action</strong></summary>

| Stage | What the application does |
| --- | --- |
| [Risk Radar](app.js#L556) | Evaluates bone, body mass, hydration, mind, immune and heart signals. Some rules use recent records. The body mass signal uses a rolling energy deficit rather than a measured change in weight. |
| [Mind](app.js#L577-L590) | Checks mood, sleep, appetite, fatigue and menu fatigue, including limited food variety when relevant. One flag means **Watch**. Two or more mean **Act**. |
| [Act Now](app.js#L2129) | Groups suggestions by signal and checks supply constraints. In Alex’s case, it offers a choice from the crew’s available foods. |

</details>

<details>
<summary><strong>How the team checked the rules</strong></summary>

The team compared scenarios from the literature with the behavior of the prototype. These checks test whether a rule responds in the intended direction. They cannot establish how accurately it predicts an individual astronaut’s outcome.

| Published observation | What NBE checks | Limit of the comparison |
| --- | --- | --- |
| [Zwart et al. (2014)](https://pubmed.ncbi.nlm.nih.gov/25197887/) examined energy intake and body mass in 25 ISS crew members. | [Body Mass](app.js#L566-L573) averages the daily energy balance over available records in the last seven days. Sustained intake at 80% of target corresponds to the default 20% deficit threshold for **Act**. | The signal tracks intake relative to a target. It does not estimate kilograms lost. |
| [Smith et al. (2012)](https://pubmed.ncbi.nlm.nih.gov/22549960/) studied bone outcomes alongside resistance exercise and nutrition. | [Bone](app.js#L558-L566) checks resistance work and the calcium, vitamin D and protein entries. A missed session plus a nutrient flag triggers **Act**. Either alone triggers **Watch**. | The dashboard has no bone density measurement. |

</details>

[Component rules](app.js#L512-L543) · [Weighted mean](app.js#L544-L550) · [Food inventory model](app.js#L931) · [Scientific references](#references)

The score, weights, cutoffs and alert logic are Team NBE’s prototype design choices. The cited studies provide context for individual measures. They do not validate the combined score or establish it as a NASA standard.

## Reproducibility and limitations

**Check the exported data.** Start with a fresh demo, sign in as Alex and open **Ground Link**. Export CSV and JSON. Find the row with `mission_day = 41` in Alex’s records and compare it with the dashboard.

| What to verify | CSV column | JSON field | Expected value |
| --- | --- | --- | --- |
| Daily score | `readiness_score` | `readiness_score` | 82 |
| Mind signal | `signal_mind` | `signals.mind` | Act |
| Logged sleep | `sleep_h` | `sleep_h` | 6 |
| Menu fatigue | `menu_fatigue` | `menu_fatigue` | true |

The [record builder](app.js#L711-L738) and [CSV conversion](app.js#L766-L773) expose the same observations in different formats. The weather fields may vary with the date and network availability.

**What the example establishes.** The case demonstrates how the default rules transform a simulated record into a score and a separate alert. The literature comparisons use published group results. These comparisons cannot establish predictive accuracy for individual astronauts or a clinical benefit. The two-minute check-in is a design goal. Measuring completion time would require a user study.

**What to evaluate next.** Compare alerts across plausible weight and threshold settings, then test whether users can explain a flagged signal and find an available alternative meal. Record task time, errors and missed alerts separately.

## Technology stack

| Language | Source | Responsibility |
| --- | --- | --- |
| **HTML5** | [index.html](index.html) | Launch screen, navigation and application shell |
| **CSS3** | [app.css](app.css) | Responsive layout, typography, color and motion |
| **JavaScript** | [app.js](app.js) | Check-ins, scoring, SVG charts, inventory, local storage and exports |

| Technology / Resource | Purpose |
| --- | --- |
| **Three.js** | Renders the 3D crew profile. |
| **SVG** | Draws the readiness gauge, trend charts and food supply forecasts. |
| **NASA DONKI API** | Retrieves solar flare and solar particle event data for mission records. |
| **USDA FoodData Central** | Supplies nutrient estimates for 37 of the 38 initial menu items. |
| **TACO** | Provides Brazilian food composition data for baked pão de queijo. |
| **Local Storage** | Saves crew profiles, check-ins and inventory in the browser. |
| **CSV / JSON** | Exports tabular and structured records for analysis in other tools. |
| **Figma** | Supports interface design and prototyping. |
| **GitHub Pages** | Hosts and deploys the public demo. |

## Architecture

| Step | Data flow in the prototype |
| --- | --- |
| [Meal entry](app.js#L161-L263) | The initial menu has 38 items. USDA records supply 37 nutrient estimates. TACO supplies the baked pão de queijo entry. The app scales the values to the displayed serving. |
| [Shared inventory](app.js#L931) | Remaining stock equals the last count plus deliveries and signed adjustments, minus logged servings. The default planning horizon includes a 14-day margin. |
| [Daily record](app.js#L711-L766) | Each export uses a crew code and mission day. It includes the inputs, readiness result, six signals, space weather and a supply snapshot. Crew codes can still identify people within a small group. |
| [Ground Link](app.js#L2179) | The demo simulates delayed messages. The crew can review proposed changes on board. No remote flight operations center receives the data. |

The submission also proposes a use on Earth. An isolated Antarctic station could use the same inventory forecast to plan meals until resupply. [ESA’s Concordia station](https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Research/Mission_to_Mars_via_Antarctica) illustrates the setting. This is a proposed use case, not a field deployment.

The application runs in the browser. Each check-in updates the local roster and shared inventory. The dashboard and Ground Control read from that browser’s records. To move records between devices, export them from Ground Link. Demo PINs only separate views. Anyone with access to browser storage can inspect the records.

The 3D profile loads Three.js r128 from a CDN. Menu nutrient values are bundled with the application.

### Two builds

The original submission described a single HTML file. The editable version now separates HTML, CSS and JavaScript.

- **Editable project** — [Download the repository](https://github.com/gabrielguimma/nutrition-beyond-earth/archive/refs/heads/main.zip), extract it and open `index.html` beside `app.css` and `app.js`. No build step or local server is required.
- **Single-file demo** — [index-protected.html](index-protected.html) packages the styles and JavaScript together. Packing offers no security. The [original single-file source](https://github.com/gabrielguimma/nutrition-beyond-earth/blob/f6f783ae6f3b9818683fe2d4d2063e75f4e23dba/index.html) is preserved in the project history.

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

## Sources

[Astrofeed project submission](https://www.spaceappschallenge.org/2026/find-a-team/astrofeed/?tab=project) · [Application bibliography](app.js#L2375-L2400) · [Scoring implementation](app.js#L496-L550)

| Question | Where to look |
| --- | --- |
| How were mission targets selected? | NASA-STD-3001 and Smith and Zwart (2020) provide the mission requirements. The [configuration](app.js#L10-L125) identifies provisional values. |
| Where do the meal values come from? | NASA’s Artemis II menu informed food selection. USDA FoodData Central and TACO supply nutrient estimates for the bundled portions. |
| Why track these signals? | Zwart et al. (2014) discuss body mass. Smith et al. (2012) examine exercise, nutrition and bone. Barger et al. (2014) cover sleep, and Crucian et al. (2016) describe in-flight symptoms. |
| What does Ground Control use? | The inventory model uses local check-ins and supply events. NASA DONKI supplies space-weather context. Neither a solar event nor a crew member’s inventory level enters the weighted mean directly. |

## References

Sources from the Astrofeed submission and **About → References**, grouped by subject in ABNT style. The team used the mission literature to select measures, food databases to estimate nutrients and design references to build the interface. Article entries include DOIs and link to PubMed or the publisher. NASA report links open technical records or full texts.

<details>
<summary><strong>Mission requirements and operations</strong></summary>

FLYNN-EVANS, Erin. **Human performance and fatigue**. [S. l.]: NASA, 2023. Disponível em: <https://ntrs.nasa.gov/api/citations/20230009813/downloads/2023-07-18%20Flynn-Evans%20SWS.pdf>. Acesso em: 21 dez. 2026.

GUILLIAMS, Mark E. et al. **Preflight and in-flight exercise conditions for astronauts on the International Space Station**. [S. l.]: NASA, 2011. Disponível em: <https://ntrs.nasa.gov/citations/20110016265>. Acesso em: 21 dez. 2026.

LYNCH, Chase S. et al. **Logistics rates and assumptions for future human spaceflight missions beyond LEO**. [S. l.]: NASA, 2023. Disponível em: <https://ntrs.nasa.gov/citations/20230013896>. Acesso em: 21 dez. 2026.

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **NASA spaceflight human system standard**: human factors, habitability, and environmental health. Washington, DC: NASA, 2026. v. 2. NASA-STD-3001. Disponível em: <https://www.nasa.gov/reference/nasa-std-3001v2/>. Acesso em: 21 dez. 2026.

SMITH, Scott M.; ZWART, Sara Rathman. **Nutritional requirements for exploration missions up to 365 days**. Rev. 1. Houston: NASA Johnson Space Center, 2020. JSC-67378. Disponível em: <https://ntrs.nasa.gov/api/citations/20205008306/downloads/JSC67378%20Expl%20Nutr%20Reqs%20042020.pdf>. Acesso em: 21 dez. 2026.

</details>

<details>
<summary><strong>NASA standards and technical briefs</strong></summary>

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **7.0 Habitability functions**. In: NASA. **NASA-STD-3001**. Washington, DC: NASA, 2026. v. 2, seção 7. Disponível em: <https://www.nasa.gov/reference/7-0-habit-ability-functions-vol-2/>. Acesso em: 21 dez. 2026.

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **Design for ionizing radiation protection**. Rev. G. Washington, DC: NASA, 2025. OCHMO-TB-020. Disponível em: <https://www.nasa.gov/wp-content/uploads/2023/12/ochmo-tb-020-radiation-protection.pdf>. Acesso em: 21 dez. 2026.

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **Food and nutrition**. Rev. E. Washington, DC: NASA, 2025. OCHMO-TB-013. Disponível em: <https://www.nasa.gov/wp-content/uploads/2023/12/ochmo-tb-013-food-and-nutrition.pdf>. Acesso em: 21 dez. 2026.

</details>

<details>
<summary><strong>Spaceflight research and flight data</strong></summary>

BARGER, Laura K. et al. Prevalence of sleep deficiency and use of hypnotic drugs in astronauts before, during, and after spaceflight: an observational study. **The Lancet Neurology**, [S. l.], v. 13, n. 9, p. 904–912, 2014. DOI: 10.1016/S1474-4422(14)70122-X. Disponível em: <https://pubmed.ncbi.nlm.nih.gov/25127232/>. Acesso em: 21 dez. 2026.

CRUCIAN, Brian et al. Incidence of clinical symptoms during long-duration orbital spaceflight. **International Journal of General Medicine**, [S. l.], v. 9, p. 383–391, 2016. DOI: 10.2147/IJGM.S114188. Disponível em: <https://doi.org/10.2147/IJGM.S114188>. Acesso em: 21 dez. 2026.

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **Unveiling astronaut health**: explore the latest Space Omics and Medical Atlas (SOMA) package in Nature Press. Washington, DC: NASA, [2024]. Disponível em: <https://www.nasa.gov/osdr-latest-news-soma-publications/>. Acesso em: 21 dez. 2026.

SANDERS, Lauren M. et al. Inspiration4 data access through the NASA Open Science Data Repository. **npj Microgravity**, [S. l.], v. 10, n. 1, art. 56, 2024. DOI: 10.1038/s41526-024-00393-5. Disponível em: <https://doi.org/10.1038/s41526-024-00393-5>. Acesso em: 21 dez. 2026.

SMITH, Scott M. et al. Benefits for bone from resistance exercise and nutrition in long-duration spaceflight: evidence from biochemistry and densitometry. **Journal of Bone and Mineral Research**, [S. l.], v. 27, n. 9, p. 1896–1906, 2012. DOI: 10.1002/jbmr.1647. Disponível em: <https://pubmed.ncbi.nlm.nih.gov/22549960/>. Acesso em: 21 dez. 2026.

SMITH, S. M. et al. **Bone metabolism on ISS missions**. [S. l.]: NASA, 2014. Disponível em: <https://ntrs.nasa.gov/citations/20140013483>. Acesso em: 21 dez. 2026.

SMITH, S. M.; HEER, M. A.; ZWART, S. R. **Nutritional status assessment (SMO 016E)**. [S. l.]: NASA, 2014. Disponível em: <https://ntrs.nasa.gov/citations/20140013313>. Acesso em: 21 dez. 2026.

SPECTOR, Elisabeth et al. **Bisphosphonate as a countermeasure to space flight-induced bone loss**. [S. l.]: NASA, 2009. Disponível em: <https://ntrs.nasa.gov/citations/20090041838>. Acesso em: 21 dez. 2026.

ZWART, Sara R. et al. Body mass changes during long-duration spaceflight. **Aviation, Space, and Environmental Medicine**, [S. l.], v. 85, n. 9, p. 897–904, 2014. DOI: 10.3357/ASEM.3979.2014. Disponível em: <https://pubmed.ncbi.nlm.nih.gov/25197887/>. Acesso em: 21 dez. 2026.

</details>

<details>
<summary><strong>Menu, food composition and space weather</strong></summary>

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **Artemis II: what’s on the menu?** Washington, DC: NASA, 3 mar. 2026. Disponível em: <https://www.nasa.gov/missions/artemis/artemis-2/artemis-ii-whats-on-the-menu/>. Acesso em: 21 dez. 2026.

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. Community Coordinated Modeling Center. **CCMC DONKI system**. Greenbelt: NASA Goddard Space Flight Center, [s. d.]. Disponível em: <https://ccmc.gsfc.nasa.gov/tools/DONKI/>. Acesso em: 21 dez. 2026.

UNITED STATES. Department of Agriculture. Agricultural Research Service. **FoodData Central**. [S. l.]: USDA, 2019. Disponível em: <https://fdc.nal.usda.gov/>. Acesso em: 21 dez. 2026.

UNIVERSIDADE ESTADUAL DE CAMPINAS. Núcleo de Estudos e Pesquisas em Alimentação. **Tabela brasileira de composição de alimentos**: TACO. 4. ed. rev. e ampl. Campinas: NEPA-UNICAMP, 2011. Disponível em: <https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf>. Acesso em: 21 dez. 2026.

</details>

<details>
<summary><strong>Mission analogs, menu context and interface design</strong></summary>

EUROPEAN SPACE AGENCY. **Mission to Mars via Antarctica**. [S. l.]: ESA, 21 dez. 2005. Disponível em: <https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Research/Mission_to_Mars_via_Antarctica>. Acesso em: 21 dez. 2026.

GOOGLE. **Archivo**. Google Fonts. [S. l.]: Google, [s. d.]. Disponível em: <https://fonts.google.com/specimen/Archivo>. Acesso em: 21 dez. 2026.

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **Artemis II crew menu**. Houston: NASA Johnson Space Center, 2026. Infográfico NP-2026-01-001-JSC. Disponível em: <https://www.nasa.gov/wp-content/uploads/2026/03/np-2026-01-001-jsc-artemis-ii-crew-menu-infographic-3-06-26.pdf>. Acesso em: 21 dez. 2026.

NATIONAL AERONAUTICS AND SPACE ADMINISTRATION. **Typography**. NASA Web Design System. [S. l.]: NASA, [s. d.]. Disponível em: <https://nasa.github.io/nasawds-site/components/typography/>. Acesso em: 21 dez. 2026.

TOPCODER. **NASA ISS FIT**. [S. l.]: Topcoder, [s. d.]. Disponível em: <https://www.topcoder.com/case-studies/nasa-iss-fit>. Acesso em: 21 dez. 2026.

WORLD WIDE WEB CONSORTIUM. **Understanding success criterion 2.5.5**: target size (Level AAA). WCAG 2.1. [S. l.]: W3C, [s. d.]. Disponível em: <https://www.w3.org/WAI/WCAG21/Understanding/target-size.html>. Acesso em: 21 dez. 2026.

**Additional reading listed in the submission** · [What are NASA’s Artemis II astronauts eating? 58 tortillas, 43 cups of coffee and a lot of hot sauce](https://www.scientificamerican.com/article/what-are-nasas-artemis-ii-astronauts-eating-58-tortillas-43-cups-of-coffee/) (*Scientific American*). The NASA menu infographic above is the primary source for the counts.

</details>

## Team

Gabriel, Daniel and Lucas worked together to define the nutritional criteria, develop the nutrition calculations and organize the nutrient data used in the prototype.

Gabriel and Daniel worked together on both the front end and the application logic. In this prototype, both run in the browser.

| Team member | Academic background | Contributions |
| --- | --- | --- |
| **Gabriel Guimarães** | Studying Nutrition and Information Technology Management (GTI) | Focused on front-end development, scientific reference curation, data organization and local storage, and integration with the NASA DONKI API. Also contributed to specific parts of the application logic. |
| **Lucas Pires** | Studying Nutrition | Helped audit and test the application. |
| **Daniel Marcos** | Holds a degree in Physical Education and is studying Nutrition and Systems Analysis and Development (ADS) | Focused on application logic and data processing. Also helped develop and audit the front end. |

## Authorship and license

© 2026 Gabriel Guimarães Lopes Cerqueira Santos, Daniel Marcos Morais de Souza Pinto, and Lucas Silva Pires.

Nutrition Beyond Earth is distributed under the [MIT License](LICENSE).
