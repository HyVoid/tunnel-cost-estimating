# Drill-and-Blast Tunnel Cost Estimator & Material BOQ Engine (Excel)

<img width="1920" height="890" alt="image" src="https://github.com/user-attachments/assets/5b11e269-7a93-4c35-97f9-9d6414577f9c" />

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Web%20Demo%20%7C%20Microsoft%20Excel-217346.svg)](#browser-demo-vs-excel-workbook-at-a-glance)
[![Excel](https://img.shields.io/badge/Compatibility-Excel%20365%20%7C%20Dynamic%20Arrays-success)](#technical-details)
[![No VBA](https://img.shields.io/badge/Macros-100%25%20No--VBA%20Native%20Formulas-lightgrey)](#technical-details)

A structured **9-sheet Excel estimating and Bill of Quantities (BOQ) workbook** built for civil, mining, and infrastructure contractors pricing drill-and-blast tunneling projects. Move beyond static "volume $\times$ unit rate" guesses with a decoupled, multi-zone estimating engine that connects tunnel geometry and engineer-verified rock class assumptions directly to blast cycles, schedule duration, procurement-ready material BOQ, equipment and crew resource costing, and commercial tender pricing.

Designed specifically to support organizations—including contractors transitioning from **Manpower Supply** to **End-to-End Tunnel Contracting**—this workbook turns drill-and-blast quantity takeoff, cycle-time scheduling, and three-tier commercial cost buildup into a transparent, auditable spreadsheet workflow.

> **Try the workflow:** [Open the Interactive Browser Demo](https://hyvoid.github.io/tunnel-cost-estimating/) — Explore a representative drill-and-blast takeoff and costing flow in your browser. This experience demonstrates the problem-solving logic; it does not include the full 9-sheet calculation engine, multi-zone support modeling, or commercial analysis capabilities of the Excel workbook.
>
> **Use the Excel workbench:** [Get the Full Excel Workbook (`.xlsx`)](https://www.theseusworkshop.com/l/aquodj?utm_source=github&utm_medium=GitHub%20README&utm_campaign=readme%20new%20launch&utm_content=tunnel-cost-estimator-boq) — Download the complete `.xlsx` estimating engine for offline project pricing, custom rate libraries, multi-rock-class modeling, and executive tender reporting.

---

## Browser Demo vs. Excel Workbook at a Glance

The browser demo lets you walk through a simplified, representative sequence of how tunnel inputs translate into cycles, quantities, and unit costs. The **Excel Workbook (`.xlsx`)** is the full offline estimating tool—delivering the complete 9-sheet architecture, decoupled rate tables, multi-zone geological segmentation, scenario/sensitivity analysis, and automated health checks.

| Capability / Component | Browser Demo (GitHub Pages) | Full Excel Workbook (`.xlsx`, 9 Sheets) |
| :--- | :---: | :---: |
| **Best For** | Previewing the drill-and-blast estimating logic before downloading | Pricing real tenders, building procurement BOQs, and evaluating project margins |
| **Privacy & Offline Use** | Runs in-browser with sample inputs; not intended for confidential bids | $100\%$ local offline `.xlsx` file; sensitive rates and bids stay on your machine |
| **Save & Reuse Across Projects** | Session-only preview; no reusable master template | Save project copies and maintain reusable rate and assumption libraries |
| **Multi-Zone Rock Class Engine (Class I–V)** | Representative single-zone / simplified preview | Included (`01_Project_Inputs`, `02_Eng_Assumptions`, `04_DB_Calc_Engine`) |
| **Decoupled Rate Database** | Sample rates only | Included (`03_Rate_Database`: Materials, Equipment, Labour, Site Operating) |
| **Procurement-Ready Material BOQ** | Simplified quantity preview | Included (`05_Material_BOQ`: net qty, wastage, billable qty, $\text{Cost/m}$, cost share) |
| **Cycle-Driven & Duration-Driven Equipment + Crew Costing** | — | Included (`06_Equip_Labour`: links cycle hours and total project months to fleet & shift crews) |
| **Three-Tier Commercial Cost Summary** | Basic cost readout | Included (`07_Cost_Summary`: Direct Cost, Site Operating, Overhead, Contingency, Margin) |
| **Scenario Switcher & 2-Way Sensitivity Matrices** | — | Included (`08_Scenario_Analysis`: Base / Adverse Rock / High Efficiency + What-If Data Tables) |
| **Executive Dashboard & Automated Health Checks** | — | Included (`09_Dashboard`: 1-page A4 print layout + formula & engineering sanity checks) |
| **Access** | [Open Browser Demo](https://hyvoid.github.io/tunnel-cost-estimating/) | [Get the Excel Workbook](https://www.theseusworkshop.com/l/aquodj?utm_source=github&utm_medium=GitHub%20README&utm_campaign=readme%20new%20launch&utm_content=tunnel-cost-estimator-boq) |
<img width="1920" height="890" alt="image" src="https://github.com/user-attachments/assets/a7160ae2-5cdb-4d34-8600-fe89f3994427" />
<img width="1920" height="890" alt="image" src="https://github.com/user-attachments/assets/68e4fc96-85dc-433d-8ee5-902c41db6d67" />


---

## What It Helps You Track

This workbook bridges the gap between geological/engineering inputs and commercial bid pricing across the full drill-and-blast lifecycle:

| User Question / Problem | What the Tool Handles | Result or Decision Supported |
| :--- | :--- | :--- |
| **How much rock will we actually excavate and haul?** | Applies cross-sectional area, multi-zone lengths (Rock Class I–V), overbreak allowance, and rock swell/bulking factor. | Theoretical excavation ($\text{m}^3$), actual excavation with overbreak ($\text{m}^3$), and loose mucking volume ($\text{m}^3$). |
| **How many blast rounds and how long will excavation take?** | Calculates blast cycles from segment length and pull length, then aggregates task-by-task cycle hours against shift schedules and equipment availability. | Total blast cycles, average advance rate ($\text{m/day}$), and total project duration (days & months). |
| **How much explosive, detonator, and drilling consumable volume do we need to buy?** | Supports dual-mode explosive estimation (by powder factor $\text{kg/m}^3$ or charge per round) plus total drill meters divided by bit/rod service life, with procurement wastage. | Net takeoff vs. billable procurement BOQ (`05_Material_BOQ`) with implied powder factor sanity verification. |
| **How do changing ground conditions impact primary support quantities?** | Independently calculates shotcrete (with rebound loss and overbreak perimeter adjustment), rock bolts, wire mesh (coverage + overlap), and steel ribs per rock class zone. | Accurate rock-class-weighted support quantities and unit material cost per linear meter ($\text{Cost/m}$). |
| **How do we transition from manpower supply to full-scope equipment and crew pricing?** | Separates cycle-driven equipment (jumbo, loader, dump trucks, shotcrete robot) from duration-driven plant (ventilation, pumps, compressors) and links shift crews to derived project months. | Consolidated equipment and fully loaded crew cost schedule (`06_Equip_Labour`). |
| **What is our true break-even cost and target tender price?** | Rolls up direct costs, duration-based site operating costs, corporate overhead, geological contingency, and contractor margin. | Complete commercial cost summary (`07_Cost_Summary`) with $\text{Cost/m}$ and $\text{Cost/m}^3$ unit economics. |
| **What happens to our margin if rock degrades or advance rates slip?** | Runs side-by-side scenario presets and native Excel two-way sensitivity tables across pull length, cycle time, material prices, and overbreak. | Downside risk visibility before bid submission (`08_Scenario_Analysis` & `09_Dashboard`). |

---

## Quick Start Workflow

The workbook flows strictly left to right—from controlled inputs and decoupled rates through a locked calculation engine to commercial outputs:

1. **Define Project Geometry, Rock Zones & Shifts (`01_Project_Inputs`):** Enter project metadata, currency, cross-sectional area, lined perimeter, excavation method (`Full Face` or `Heading & Bench`), segment lengths across Rock Classes I–V, working shifts/availability, and commercial markup rates (overhead, contingency, margin).
2. **Enter Engineer-Verified Assumptions (`02_Eng_Assumptions`):** Populate the Rock Class I–V matrix with hole depth, pull length, holes per round, explosive estimation mode, overbreak and swell factors, primary support specs (shotcrete, bolts, mesh, steel ribs), and step-by-step cycle time breakdown.
3. **Maintain the Decoupled Rate Database (`03_Rate_Database`):** Update supplier unit rates and wastage percentages for materials, hourly/monthly all-in equipment rates, fully burdened labour rates by role, and monthly/daily site operating expenses.
4. **Inspect Automated Takeoffs, BOQ & Resource Schedules (`04_DB_Calc_Engine`, `05_Material_BOQ`, `06_Equip_Labour`):** Review the locked calculation engine's automated volumes, cycles, and schedule duration; verify procurement-ready material quantities and confirm cycle-driven equipment hours and shift crew headcounts.
5. **Review Commercial Pricing, Stress-Test Risk & Export (`07_Cost_Summary`, `08_Scenario_Analysis`, `09_Dashboard`):** Check total project cost and unit metrics ($\text{Cost/m}$ and $\text{Cost/m}^3$), compare Base vs. Adverse Rock vs. High Efficiency scenarios, verify the green `ALL CHECKS PASSED` health indicator, and print the one-page A4 executive dashboard.

> **Browser Demo vs. Workbook Scope:** In the [GitHub Pages Browser Demo](https://hyvoid.github.io/tunnel-cost-estimating/), you can test a simplified version of Steps 1–3 to see how geometry and drill-and-blast parameters flow into cycles and indicative costs. Full multi-zone Rock Class I–V modeling, complete rate tables, equipment/labour scheduling, two-way sensitivity matrices, and printable BOQ/dashboard outputs require the **[Excel Workbook](https://www.theseusworkshop.com/l/aquodj?utm_source=github&utm_medium=GitHub%20README&utm_campaign=readme%20new%20launch&utm_content=tunnel-cost-estimator-boq)**.

---

## The Business Logic & Methodology

### The Industry Logic Behind Drill-and-Blast Tunnel Estimating (and 4 Costly Blind Spots)

> **Core Operational Principle:** Drill-and-blast tunnel cost is never a simple $\text{Volume} \times \text{Unit Rate}$ equation. Every linear meter is governed simultaneously by **cycle-driven consumption** (what you burn per blast round) and **duration-driven burn** (what you pay every day and month the heading stays open across shifting ground conditions).

When estimators rely on flat historical averages or ad-hoc spreadsheets, four recurring blind spots quietly erode project margins:

1. **The "Volume $\times$ Flat Rate" Illusion**
   * **What happens in practice:** Bids price excavation by multiplying total theoretical volume by a single blended rate per $\text{m}^3$.
   * **Why it fails:** Explosives, drill bits, and haulage scale with *blast cycles and excavated rock*, whereas ventilation power, dewatering, camp operations, supervision, and monthly equipment rentals scale with *calendar duration*. When cycle times stretch, duration-driven costs escalate even though excavated volume does not change.
   * **The consequence:** A seemingly small drop in daily advance rate silently wipes out contractor profit.
   * **How this workbook addresses it:** `04_DB_Calc_Engine` derives total project days and months from cycle-time breakdowns and shift availability, explicitly separating `Cycle-Driven` and `Duration-Driven` cost drivers across `06_Equip_Labour` and `07_Cost_Summary`.

2. **The "Single Rock Class" Average**
   * **What happens in practice:** A tunnel alignment is estimated using one representative rock quality from portal to portal.
   * **Why it fails:** Real alignments pass through varying geological zones. Moving from competent rock (Class I/II) to poor ground (Class IV/V) simultaneously shortens pull length, increases blast cycles, slows cycle time, and intensifies shotcrete, rock bolt, mesh, and steel rib requirements.
   * **The consequence:** Averaging geology underestimates both primary support materials and total schedule duration.
   * **How this workbook addresses it:** `01_Project_Inputs` and `02_Eng_Assumptions` segment the tunnel into up to **5 distinct Rock Class zones (Class I–V)**, computing each zone independently in `04_DB_Calc_Engine` before rolling up project totals.

3. **The "Theoretical Neat Line" Takeoff**
   * **What happens in practice:** Material BOQs and haulage estimates are built directly from theoretical design cross-sections.
   * **Why it fails:** Blasting inevitably produces overbreak beyond the neat excavation line; blasted rock expands according to a swell/bulking factor (typically $1.50\text{--}1.70$) when loaded into dump trucks; shotcrete suffers rebound loss (typically $15\%\text{--}25\%$) and covers an irregular overbroken perimeter; and procurement requires wastage allowances.
   * **The consequence:** Fleet haulage capacity is undersized and material procurement runs short mid-construction.
   * **How this workbook addresses it:** `04_DB_Calc_Engine` applies explicit overbreak, swell, rebound, and overlap multipliers, while `05_Material_BOQ` separates `Net Quantity` from `Billable / Procurement Qty`.

4. **Hard-Coded Rate Coupling & Unchecked Engineering Inputs**
   * **What happens in practice:** Unit prices are typed directly inside takeoff formulas, and typos in engineering parameters (such as pull length exceeding hole depth or unrealistic powder factors) go unnoticed.
   * **Why it fails:** Updating supplier quotes requires editing dozens of cells, creating broken references and version drift, while silent input errors distort the entire bid.
   * **The consequence:** Fragile tender files that cannot be audited or rapidly repriced during negotiations.
   * **How this workbook addresses it:** `03_Rate_Database` completely decouples pricing from quantity logic via structured Excel Tables and dynamic lookups (`XLOOKUP`), backed by automated error reconciliation and engineering sanity warnings on `09_Dashboard`.

### Why Understanding Cycle-and-Duration Estimating Is Easy — But Applying It Yourself Breaks Down

Understanding that pull length affects cycles, cycles affect duration, and duration affects monthly costs is straightforward. Keeping all of those interacting factors synchronized across multiple rock zones, rate revisions, and tender scenarios inside a manual spreadsheet is where DIY models break down:

| Interacting Factor | What Goes Wrong in a DIY Spreadsheet / Manual Process | How This Workbook Handles It |
| :--- | :--- | :--- |
| **Multi-Zone Geological Segmentation** | Copying tabs for each rock class breaks summary formulas and makes global geometry changes error-prone. | Single-source geometry on `01_Project_Inputs` feeds a structured 5-column Rock Class I–V calculation matrix in `04_DB_Calc_Engine`. |
| **Cycle Time $\rightarrow$ Schedule $\rightarrow$ Cost Cascade** | Estimators manually guess project months for crew salaries and site overheads, leaving them disconnected from actual drill/muck/support cycle hours. | `04_DB_Calc_Engine` computes total project days and months directly from cycle count, cycle hours, shift schedule, and utilization—dynamically driving `06_Equip_Labour` and `07_Cost_Summary`. |
| **Dual-Mode Explosive Calculation & Sanity Checking** | Switching between powder-factor estimating ($\text{kg/m}^3$) and charge-per-round estimating requires rewriting formulas, with no automatic cross-check. | Built-in mode switcher (`By Powder Factor` / `By Charge per Hole`) paired with an automatic `Implied PF` reverse-calculation check and conditional warning threshold. |
| **Compounding Volume & Loss Multipliers** | Overbreak, swell factor, shotcrete rebound, mesh overlap, and procurement wastage are either double-counted or forgotten in nested formulas. | Transparent step-by-step calculation lines separating theoretical volume, overbreak volume, loose mucking volume, net material takeoff, and billable procurement quantity. |
| **Supplier Quote Revisions** | Updating explosive, concrete, diesel, or crew wage rates during bidding requires hunting across multiple tabs. | Centralized `03_Rate_Database` with four structured tables (`tbl_MatRates`, `tbl_EquipRates`, `tbl_LabRates`, `tbl_SiteRates`) queried dynamically via `XLOOKUP`. |
| **Risk & Margin Sensitivity Testing** | Answering "what if pull length drops $0.3\text{ m}$ and material prices rise $10\%$?" requires manually saving duplicate files. | Native `08_Scenario_Analysis` with three preset scenarios plus two-way Excel What-If Data Tables. |

### Everyday DIY Spreadsheets vs. This Workbook

| Real-World Challenge | Common DIY / Manual Approach | How This Workbook Handles It |
| :--- | :--- | :--- |
| **Updating supplier or labour quotes late in a bid** | Manually finding and overwriting unit prices embedded in takeoff sheets, risking missed cells. | Edit one row in `03_Rate_Database`; `05_Material_BOQ`, `06_Equip_Labour`, and `07_Cost_Summary` recalculate automatically. |
| **Checking whether a bid has broken links or missing rates** | Manual spot-checking line by line before submission. | Automated reconciliation checks (length match, zero-rate detection, Direct Cost cross-footing $< 0.01$) surfaced as a live status light on `09_Dashboard`. |
| **Validating engineering realism of assumptions** | Relies entirely on separate manual review; typos like $110\%$ pull efficiency or $0\%$ rebound can slip through. | Soft engineering warnings automatically flag pull efficiency outside $70\%\text{--}100\%$, implied powder factor outside $0.5\text{--}3.5\text{ kg/m}^3$, and missing rebound values. |
| **Presenting cost structure to management or clients** | Piecing together screenshots and ad-hoc charts from raw working tabs. | Ready-to-print, 1-page landscape A4 `09_Dashboard` with 6 core KPI cards, cost breakdown visuals, Top Cost Drivers chart, and core procurement BOQ summary. |
| **Protecting calculation logic across a team** | Engineers or commercial staff accidentally overwrite formulas while updating project inputs. | International color-coding standard (blue inputs, black intra-sheet formulas, green cross-sheet links) with worksheet protection locking calculation engines. |

> **Important Scope & Engineering Boundary:** This workbook is a **standardized quantity takeoff, resource planning, and cost estimation engine**. It does **not** perform automated blast pattern design, explosive safety engineering, or geotechnical rock support design. All rock class assignments, blast hole patterns, powder factors, support specifications, and cycle time assumptions remain controlled inputs that must be verified by qualified tunnel, blasting, or geotechnical engineers.

---

## Who It's Built For & Supported Scenarios

### Intended Users

* **Manpower Supply Contractors Transitioning to Full-Scope Tunneling:** Retain familiar shift-crew labour scheduling while adding rigorous material BOQ, equipment fleet, and commercial pricing capabilities.
* **Tunnel Cost Estimators & Quantity Surveyors (QS):** Produce repeatable, auditable quantity takeoffs, procurement BOQs, and unit rate buildups ($\text{Cost/m}$ and $\text{Cost/m}^3$).
* **Bid & Commercial Managers:** Evaluate overhead, geological contingency, target margin, and downside sensitivity across geological and price scenarios.
* **Tunnel & Blasting Engineers:** Supply and verify structured technical assumptions (Rock Class I–V parameters, cycle times, support specs) without rebuilding financial spreadsheets.
* **Procurement Planners:** Extract billable material quantities separated from theoretical net takeoffs.

### Supported Scenarios

* **Excavation Methods:** Conventional drill-and-blast tunneling using **Full Face** or **Heading & Bench** excavation.
* **Project Types:** Civil highway/rail/metro NATM tunnels, hydropower headrace/access tunnels and caverns, underground hard rock mining drifts/declines, and municipal rock utility conduits.
* **Geological Profiles:** Uniform alignments (single rock class) or variable alignments segmented across up to **5 rock class zones (Class I–V)**.
* **Use Cases:** Pre-bid feasibility estimates, formal tender pricing, independent shadow-bid checks, supplier quote comparison, and internal budget validation.

### Out-of-Scope / Unsupported Use Cases

* **Tunnel Boring Machine (TBM) or Roadheader Projects:** Cycle structure, cutterhead consumables, and segmental lining mechanics differ materially and are not modeled here.
* **Geotechnical / Blast Safety Design:** Never use workbook outputs as a substitute for site-specific geotechnical investigations, engineered blast plans, vibration limits, or structural support designs.
* **Live Construction Cost Accounting (Current Release):** The core 9-sheet workbook focuses on pre-construction estimating and budgeting. (See *Technical Details* for the planned Phase 2 `10_Actual_Tracking` variance extension architecture.)

---

## Technical Details

<details>
<summary><strong>Expand Technical Reference: 9-Sheet Architecture, Core Formulas, Formatting Standards, Integrity Checks & Phase 2 Extensibility</strong></summary>

### 1. Workbook Architecture & Data Flow (9-Sheet Blueprint)

```text
[01_Project_Inputs] --+
                      +--> [04_DB_Calc_Engine] --+--> [05_Material_BOQ] --+
[02_Eng_Assumptions] -+      (Takeoff & Cycle)   |                        |
                                                 +--> [06_Equip_Labour] --+--> [07_Cost_Summary] --+--> [09_Dashboard]
[03_Rate_Database] ------------------------------+------------------------+           ^            |
  (Mat / Equip / Lab / Site)                                                          |            +--> [08_Scenario_Analysis]
                                                                                      +---------------- (Scenarios & Data Tables)
```

### 2. Sheet-by-Sheet Inventory

| No. | Sheet Name | Layer | Core Responsibility | Primary Role |
| :---: | :--- | :--- | :--- | :--- |
| **01** | `01_Project_Inputs` | Input | Project metadata, geometry ($A$, $P_{\text{lined}}$), Rock Class I–V segment lengths, shifts, utilization, commercial rates | Project / Bid Manager |
| **02** | `02_Eng_Assumptions` | Input | Rock Class I–V matrix: hole depth, pull length, holes/round, explosive mode, overbreak/swell, support specs, cycle time breakdown | Tunnel / Blasting Engineer |
| **03** | `03_Rate_Database` | Database | 4 structured Excel Tables: `tbl_MatRates`, `tbl_EquipRates`, `tbl_LabRates`, `tbl_SiteRates` | Procurement / Estimator |
| **04** | `04_DB_Calc_Engine` | Engine | Locked formula-only takeoff: volumes, cycles, drilling meters, consumables, explosives, primary support, total schedule days/months | **System Locked** |
| **05** | `05_Material_BOQ` | Output | Standardized BOQ linking `04_DB_Calc_Engine` quantities with `03_Rate_Database` rates, wastage, billable qty, $\text{Cost/m}$, and cost share | Estimator / Procurement |
| **06** | `06_Equip_Labour` | Calc/Output | Cycle-driven vs. duration-driven equipment hours & costs + shift-based crew headcount and loaded labour cost | Construction Mgr / Estimator |
| **07** | `07_Cost_Summary` | Output | 3-tier cost summary (Direct Cost, Site Operating, Commercial Overhead/Contingency/Margin) with $\text{Cost/m}$ and $\text{Cost/m}^3$ | Estimator / Commercial Dir. |
| **08** | `08_Scenario_Analysis` | Analysis | Base / Adverse Rock / High Efficiency scenario comparison + two native Excel 2-Way Data Tables | Bid Manager / Leadership |
| **09** | `09_Dashboard` | Executive | 1-page landscape A4 dashboard: 6 KPI cards, cost structure & top-driver charts, core BOQ summary, and model health light | Management / Client Review |

### 3. Core Mathematical Logic (`04_DB_Calc_Engine`)

For each Rock Class segment $i \in \{1 \dots 5\}$ with segment length $L_i$, design cross-sectional area $A$, and lined perimeter $P_{\text{lined}}$:

* **Excavation & Mucking Volumes:**
  * Theoretical Excavation: $V_{\text{theo}, i} = A \times L_i$
  * Actual Excavation (with overbreak $r_{\text{ob}}$): $V_{\text{exc}, i} = V_{\text{theo}, i} \times (1 + r_{\text{ob}})$
  * Loose Mucking Volume (with swell factor $f_{\text{swell}}$): $V_{\text{muck}, i} = V_{\text{exc}, i} \times f_{\text{swell}}$
* **Blast Cycles & Drilling Consumables:**
  * Blast Cycles: $N_{\text{cycles}, i} = \lceil L_i / L_{\text{pull}, i} \rceil$ (zero when $L_i = 0$)
  * Total Drill Length: $D_{\text{total}, i} = N_{\text{holes}, i} \times H_{\text{depth}, i} \times N_{\text{cycles}, i}$
  * Drill Bit / Rod Consumption: $Q_{\text{bits}, i} = \lceil D_{\text{total}, i} / \text{Life}_{\text{bit}} \rceil$
* **Explosives & Detonators (Dual Mode):**
  $$Q_{\text{exp}, i} = \begin{cases} V_{\text{exc}, i} \times q_i & (\text{Mode: By Powder Factor}) \\ Q_{\text{cycle}, i} \times N_{\text{cycles}, i} & (\text{Mode: By Charge per Round}) \end{cases}$$
  * Implied Powder Factor (Sanity Check): $\text{PF}_{\text{implied}, i} = Q_{\text{exp}, i} / V_{\text{exc}, i}$
  * Detonators: $Q_{\text{det}, i} = \lceil N_{\text{holes}, i} \times N_{\text{cycles}, i} \times f_{\text{det}} \rceil$
* **Primary Support Quantities:**
  * Shotcrete (incorporating rebound loss $r_{\text{reb}}$ and overbreak allowance $r_{\text{ob}}$):
    $$V_{\text{shot}, i} = P_{\text{lined}} \times t_{\text{shot}, i} \times L_i \times (1 + r_{\text{reb}, i}) \times (1 + r_{\text{ob}, i})$$
  * Rock Bolts: $Q_{\text{bolts}, i} = N_{\text{ring\_bolts}, i} \times \lceil L_i / S_{\text{long}, i} \rceil$
  * Wire Mesh Area: $A_{\text{mesh}, i} = P_{\text{lined}} \times L_i \times r_{\text{cov}, i} \times (1 + r_{\text{lap}, i})$
  * Steel Ribs / Arches: $W_{\text{steel}, i} = W_{\text{set}, i} \times \lceil L_i / S_{\text{arch}, i} \rceil$
* **Schedule & Productivity Engine:**
  * Total Working Hours: $T_{\text{total\_hr}, i} = N_{\text{cycles}, i} \times T_{\text{cycle}, i}$
  * Estimated Construction Days: $D_{\text{days}, i} = T_{\text{total\_hr}, i} / (\text{Hours/Day} \times \text{Availability})$
  * Total Project Months (drives duration-based costs): $M_{\text{total}} = \left(\sum_{i=1}^{5} D_{\text{days}, i}\right) / \text{Working Days per Month}$

### 4. Visual Formatting & Modeling Standards

* **User Input Cells:** Light blue fill (`#DDEBF7`) with blue font (`#0000FF`), unlocked for editing.
* **Intra-Sheet Formula Cells:** White/light gray fill with black font (`#000000`), locked via worksheet protection.
* **Cross-Sheet Reference Cells:** Green font (`#008000`) for rapid auditability.
* **Key Totals & Outputs:** Bold typography with double borders or dark header styling.
* **Single Source of Truth:** Named Ranges (`inp_Area`, `inp_Perim`, `inp_Length`, `inp_HrsDay`, `inp_DaysMth`, `inp_Util`, `inp_OH`, `inp_Cont`, `inp_Margin`) eliminate hard-coded constants.

### 5. Built-in Integrity Checks & Engineering Warnings

* **Hard Integrity Checks (drive Dashboard status light):**
  * Sum of Rock Class segment lengths equals total project length and is $> 0$.
  * Zero-rate detection via `COUNTIF` on BOQ unit rates to catch unmapped item codes.
  * Financial cross-footing: $|(\text{Material BOQ Total} + \text{Equip/Labour Total}) - \text{Cost Summary Direct Cost}| < 0.01$.
* **Soft Engineering Warnings (highlighted via conditional formatting, non-blocking):**
  * Pull efficiency ($L_{\text{pull}} / H_{\text{depth}}$) outside $70\%\text{--}100\%$.
  * Implied powder factor outside typical $0.5\text{--}3.5\text{ kg/m}^3$ bounds.
  * Shotcrete rebound loss entered as $0\%$.

### 6. Excel Compatibility & Performance

* Uses modern, non-volatile native Excel functions (`XLOOKUP`, `SUMIFS`, `ROUNDUP`, `IFERROR`) with **zero VBA macros**. For environments running Excel 2019 or earlier, `XLOOKUP` formulas can be substituted with standard `INDEX/MATCH`.
* Avoids volatile functions (`INDIRECT`, `OFFSET`) to maintain instant recalculation even with What-If Data Tables active.

### 7. Browser Demo Technical Scope & Phase 2 Extensibility

* **Browser Demo ([GitHub Pages](https://hyvoid.github.io/tunnel-cost-estimating/)):** Lightweight front-end walkthrough designed solely to illustrate the geometry $\rightarrow$ cycle $\rightarrow$ BOQ/cost workflow with sample parameters. It does not persist files, store custom rate tables, or replicate the full 9-sheet Excel model.
* **Phase 2 Roadmap (`10_Actual_Tracking`):** The workbook architecture is designed so contractors can append a 10th worksheet (`10_Actual_Tracking`) after project award to log actual monthly/round advance, material issue, and equipment hours—comparing actuals against `04_DB_Calc_Engine` and `05_Material_BOQ` baselines for Quantity, Price, and Cycle Time Variance analysis.

</details>

---

## Questions, Feedback & Ongoing Product Updates

This product is maintained and improved through practical use and user feedback. If you use the tool, you can ask questions, suggest improvements, report issues, or follow product updates through the links below.

* **Questions & workflow fit:** [Ask about tunnel geometry inputs, excavation quantities, cycle assumptions, ground-support takeoff, resource rates, or BOQ outputs](https://github.com/HyVoid/business-decision-toolbox/discussions/categories/questions)
* **Ideas & improvements:** [Suggest additional tunnel activities, cost components, validation checks, or reporting outputs](https://github.com/HyVoid/business-decision-toolbox/discussions/categories/ideas)
* **Report a bug or issue:** [Open the tunnel estimating issue form](https://github.com/HyVoid/tunnel-cost-estimator-boq-excel/issues/new?template=bug-report.yml)
* **Product updates & changelog:** [Follow maintenance and improvement notes](https://github.com/HyVoid/business-decision-toolbox/discussions/categories/product-updates)

*Privacy reminder: Share anonymized dimensions and illustrative rates only. Do not upload confidential tenders, site drawings, geotechnical investigation records, client BOQs, proprietary supplier quotations, blasting plans, internal payroll records, or access credentials.*

---

## About Theseus Workshop

**Practical industry frameworks, simplified into everyday Excel tools.**

Theseus Workshop turns established business and operational logic into practical, lightweight decision tools. Our focus is to make useful analysis accessible through familiar spreadsheets, with clear workflows and without unnecessary software complexity.

* **Get this tool:** [Theseus Workshop Product Page](https://www.theseusworkshop.com/l/aquodj?utm_source=github&utm_medium=GitHub%20README&utm_campaign=readme%20new%20launch&utm_content=tunnel-cost-estimator-boq)
* **Browse all toolkits:** [Theseus Workshop](https://www.theseusworkshop.com/)

### Companion Tools

* **[Construction Estimating & BOQ Pricing Workbench](https://github.com/HyVoid/construction-estimating):** Standardize general civil and building construction tender estimating and transform completed estimates into reusable cost libraries.
* **[Foundation Quantity Takeoff, BBS & BOQ Cost Estimation Toolkit](https://github.com/HyVoid/Foundation-Quantity-Takeoff-BBS-BOQ-Cost-Estimation-Excel-Toolkit):** Calculate foundation concrete volumes, formwork areas, earthwork quantities, reinforcement tonnage via automated bar bending schedules, and commercial BOQ values from measured dimensions.
* **[AIA Construction Cost Tracker](https://github.com/HyVoid/aia-construction-cost-tracker-excel):** Compare construction estimates against actual costs throughout project delivery using AIA-standard tracking formats.
* **[Construction Project Management Control Workbook](https://github.com/HyVoid/construction-project-management-excel):** Integrate approved budgets, change orders, progress billing, and cash flow into a unified project delivery control framework.

---

## License & Engineering Disclaimer

* **Repository & Open-Source Components:** The open-source repository components (including documentation and browser demo assets) are released under the **Apache License 2.0**. See the [`LICENSE`](LICENSE) file for the complete legal text.
* **Commercial Excel Workbook Terms:** The downloadable `.xlsx` workbook is governed by the product license terms provided at the point of distribution on the [Theseus Workshop Product Page](https://www.theseusworkshop.com/l/aquodj?utm_source=github&utm_medium=GitHub%20README&utm_campaign=readme%20new%20launch&utm_content=tunnel-cost-estimator-boq). Repository open-source terms apply only to the repository files covered by `LICENSE` and do not grant redistribution rights to commercial workbook packages unless explicitly stated.
* **Engineering Responsibility Disclaimer:** This workbook is provided solely as a standardized quantity takeoff, resource planning, and financial cost estimation tool. All blast patterns, explosive consumptions, rock mass classifications (Q-system, RMR, GSI), primary support specifications, and cycle time assumptions must be reviewed and approved by qualified tunnel, blasting, or geotechnical engineers. Outputs from this workbook do not constitute blast safety design or geotechnical support design.

---

## Stay Connected with Theseus Workshop

This workbook is part of a wider collection of practical tools for recurring business decisions. **Theseus Workshop** turns established business and industry logic into straightforward Excel tools that everyday operators can use—without unnecessary software complexity.

If you would like to hear about new tools, practical workflow ideas, and updates from our work, you are welcome to follow along *(completely optional)*:

1. **Browse all toolkits:** [Theseus Workshop](https://theseusworkshop.com)
2. **Read the Journal:** [learn the magic here](https://blog.theseusworkshop.com/)
3. **subscribe to our latest updates:** [let's see what's cool next](https://theseusworkshop.com/subscribe)

Thank you again for being part of **Theseus Workshop**. We hope this workbook makes your project planning clearer, smoother, and more rewarding.
