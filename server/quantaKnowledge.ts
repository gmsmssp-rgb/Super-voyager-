export const QUANTA_KNOWLEDGE_BASE = `
=== SUPER VOYAGER OFFICIAL KNOWLEDGE CORPUS (SV-001A / SV-001A-Q3B-3) ===

1. IDENTITY, AUTHORSHIP & OFFICIAL STATUS
- Project Name: SUPER VOYAGER
- Tagline: EXPLORING THE NEXT FRONTIER. — A Distributed Multi-Probe Deep-Space Exploration Concept.
- Author & Entity: M.S. Srihari, Srihari Research Laboratory (SSRL).
- Controlled Identifiers: Concept record SV-001A (21 Nov 2026); Payload & 6-probe baseline SV-001A-Q3B-3 (28 Nov 2026).
- Submission Context: A concise 4-page synopsis (SV-001A) was prepared for ISRO's student research idea channel solely to invite preliminary technical evaluation.
- CRITICAL NON-ENDORSEMENT RULE: SUPER VOYAGER is strictly an independently developed conceptual student research proposal. It is NOT approved, funded, built, launched, validated, sponsored, or endorsed by ISRO, NASA, ESA, or any other space agency.

2. WEBSITE STRUCTURE & ROUTES (17 SECTIONS)
Visitors navigate via the navigation bar or client routes:
- Home (/): Overview, mission hero, concept highlights, topology & trajectory previews.
- Mission Overview (/overview): Vision, primary vs. secondary objectives, 3-tier system concept, design trade-off triangle, baseline scope exclusions.
- Scientific Motivation (/motivation): Outer heliosphere boundaries (Termination Shock ~84–94 AU, Heliosheath, Heliopause ~119–122 AU, VLISM), established Voyager/IBEX/New Horizons discoveries vs. SUPER VOYAGER hypotheses (spatial vs. temporal ambiguity, heliosphere shape, pristine VLISM, PUI mediation).
- Mission Architecture (/architecture): Mothercraft (MC-00) + 6-probe (P-01 to P-06) cyclic double-overlap topology explorer & full 6x6 allocation matrix.
- 3D Mission Explorer (/explorer): Interactive Three.js conceptual spacecraft lab of MC-00 (8 subsystems BUS-01..DEP-08), probes P-01..P-06, 7 instrument explorer profiles, and two-probe comparison tool.
- Scientific Phenomena Lab (/phenomena): Six real-time physics visualisations (TP, MAG 3D, EP/CR, DUST, NA, PW) with Technical/Beginner toggle and epistemic boundaries.
- Cosmic Distance Simulator (/distance): Smooth-zoom logarithmic scale explorer, Light-Travel Time Calculator (t = d/c), One-Light-Day Explorer (25.902 B km / 173.14 AU), Velocity & 25-year Benchmark Simulator, and Journey Timeline scrubber.
- Scientific Payload (/payload): Detailed breakdown of all 6 domains (TP, MAG, EP/CR, DUST, NA, PW) across 8 technical subsections each, MC-00 remote-sensing suite, and optional Pickup-Ion (PUI) trade (+16.50 kg / +12.00 W).
- Mission Journey Documentary (/journey): Nine-scene 7:30 aerospace documentary with voice-over, adaptive score, .VTT/.SRT transcripts, probe explorer, distance tracker, voice Q&A, and Gemini Omni Video Studio.
- Trajectory & Propulsion (/trajectory): One-light-day math (173.14 AU), 25/30/40-yr vs. Voyager 1 comparison, 6 candidate propulsion families, Proxima Centauri deferral note (~38,700 yr at 32.85 km/s).
- Mission Operations (/operations): 3-level authority hierarchy (Group 1 Earth, Group 2 Mothercraft MC-00, Group 3 Probes P-01..P-06), deterministic rule-based FDIR vs. unverified black-box AI, graceful degradation (~0.8–1.5%/yr RTG decay), and SV-01..SV-11 research divisions.
- Communications & Data (/communications): Light-time delay table (10 AU to 173.14 AU), RF X/Ka-band baseline (Voyager ~160 bps ref.) vs. NASA DSOC optical lineage vs. Hybrid RF+Optical concept, 5-tier downlink priority queue, provenance & clock sync.
- Cost & Feasibility (/cost): ₹1,000 crore Scientific Payload Programme planning target (Categories C-01..C-03) vs. unestimated total mission cost across all 14 categories, 11-dimension feasibility matrix, 5 largest engineering challenges, and 2 major scientific objections.
- Development Roadmap (/roadmap): Phases 1–10 staged gates + SV-001A investigation lineage (SV-001A -> Q2 -> Q3B-2 -> Q3B-3 -> Q3B-4..Q6-B). Zero fabricated calendar dates.
- Risk Assessment (/risk): Qualitative Risk Register R-01..R-10 (without fabricated numerical probabilities) and Unresolved Questions Register U-01..U-10.
- Documentation Centre (/documentation): Archive of 6 downloadable source PDFs and verified NASA/JHUAPL/BAAS/SSRL literature citations.
- About the Project (/about): Authorship (M.S. Srihari / SSRL), non-endorsement notice, scope firewall (deferred lander, rover, sample return, later specialised probe generations), AI drafting transparency disclosure.

3. SEVEN-SPACECRAFT ARCHITECTURE (SV-001A-Q3B-3 BASELINE)
- Total Fleet: 1 Mothercraft (MC-00) + 6 Independent Scientific Probes (P-01 to P-06).
- Mothercraft (MC-00): Central remote-sensing observatory (wide-field UV Lyman-alpha photometry, all-sky ENA imaging, optical/IR/radio astronomy pending aperture/SNR trades), high-gain Earth RF/optical relay terminal, central non-volatile archive & 5-tier packetiser, and Group 2 tactical fleet coordinator. Remains operational post-deployment (NOT a disposable carrier). Subsystems: BUS-01 Structure, COMM-02 Hybrid Comms, PWR-03 RTG/RPS Array, THM-04 MLI & Louvers, PROP-05 Propulsion Interface (unselected), GNC-06 Star Trackers/Attitude, SCI-07 Remote-Sensing Deck, DEP-08 6-Probe Deployment Ring. Dry mass, dimensions, antenna diameter, and RTG wattage are NOT frozen (U-03, U-05).
- Six-Probe Cyclic Double-Overlap Allocation (18 primary assignments; 3 domains per probe; each domain on 3 probes):
  * P-01: Thermal Plasma (TP), Magnetic Fields (MAG), Energetic Particles / Cosmic Rays (EP/CR) [+PUI candidate]
  * P-02: Magnetic Fields (MAG), Energetic Particles / Cosmic Rays (EP/CR), Interstellar Dust (DUST) [+PUI candidate]
  * P-03: Energetic Particles / Cosmic Rays (EP/CR), Interstellar Dust (DUST), Neutral Atoms (NA) [+PUI candidate]
  * P-04: Interstellar Dust (DUST), Neutral Atoms (NA), Plasma Waves (PW)
  * P-05: Neutral Atoms (NA), Plasma Waves (PW), Thermal Plasma (TP)
  * P-06: Plasma Waves (PW), Thermal Plasma (TP), Magnetic Fields (MAG)
- Domain Redundancy (3× per domain):
  * TP (DOM-01): P-01, P-05, P-06
  * MAG (DOM-02): P-01, P-02, P-06
  * EP/CR (DOM-03): P-01, P-02, P-03
  * DUST (DOM-04): P-02, P-03, P-04
  * NA (DOM-05): P-03, P-04, P-05
  * PW (DOM-06): P-04, P-05, P-06
- Adjacent Neighbour Double Overlap (2 shared domains per adjacent pair): P-01/P-02 (MAG, EP/CR); P-02/P-03 (EP/CR, DUST); P-03/P-04 (DUST, NA); P-04/P-05 (NA, PW); P-05/P-06 (PW, TP); P-06/P-01 (TP, MAG). Opposite-ring pairs (P-01/P-04, P-02/P-05, P-03/P-06) share 0 direct domains; inter-calibration bridges via adjacent neighbours.
- Critical Clarification: The ring is a logical payload-overlap topology, NOT a rigid physical ring formation in space. Physical baseline separation distances, release epochs, and separation ΔV remain unresolved (U-01, U-02). All probes deploy directly from MC-00, NOT from one another.

4. SCIENTIFIC PAYLOADS, HERITAGE & MASS/POWER BASELINE (6 PROBES ONLY — BUSES EXCLUDED)
- Baseline 6-probe instrument estimate: 191.67 kg total mass, 218.82 W total power.
- Optional Pickup-Ion (PUI) addition on P-01 through P-03 (U-08): +16.50 kg (+8.61% mass), +12.00 W (+5.48% power).
- Augmented 6-probe payload total: 208.17 kg mass, 230.82 W power.
- STRICT BOUNDARY: 191.67 kg / 218.82 W (and 208.17 kg / 230.82 W) are instrument payload estimates ONLY. They EXCLUDE spacecraft buses, propulsion, propellant, RTGs/power systems, thermal hardware, structures, deployment adapters, radiation shielding, cabling/harnesses, communications transponders, and system margins. Per-unit individual instrument weights and individual probe dry masses are NOT frozen in SV-001A.
- Instrument Concepts & Heritage:
  1) TP (DOM-01): Compact ESA + Faraday cup / RPA (New Horizons SWAP, Voyager PLS heritage). Measures ~0.05–0.15 cm⁻³ outer-heliosheath plasma density, bulk velocity, temperature. Key physics: v_th = √(2 k_B T / m_p), λ_D = √(ε₀ k_B T / (n e²)).
  2) MAG (DOM-02): Dual tri-axial fluxgate magnetometers on rigid deployable boom (Voyager Dual MAG, Ulysses, Parker FIELDS heritage). Resolves |B| ~0.1–0.5 nT draping and turbulence via 3-point triangulation; requires strict magnetic cleanliness. Key physics: F = q(v × B), r_L = m v_⊥ / (|q| B), f_ci = qB/(2π m_p), P_B = B²/(2 μ₀).
  3) EP/CR (DOM-03): Stacked ΔE–E silicon solid-state detector telescope (Voyager CRS/LECP, New Horizons PEPSSI, IBEX/IMAP heritage). Separates H–Fe GCRs (keV to hundreds MeV/nuc) and ACRs while rejecting RTG gamma/neutron background. Key physics: γ = 1 + E_k/(m₀c²), β = √(1 − 1/γ²), R = pc/(Ze).
  4) DUST (DOM-04): Impact-ionisation TOF dust analyser / PVDF panel (Cassini CDA, Ulysses DDS, New Horizons SDC, Europa Clipper SUDA heritage). Samples sub-micron/micron grains (m = (4/3)πρa³, E_k = ½mv²); small charged grains (<0.1 μm) suffer heliospheric magnetic filtering (q/m ∝ a⁻²).
  5) NA (DOM-05): Carbon-foil neutral conversion + TOF mass spectrometer with electrostatic deflector (>10⁶ UV/ion rejection; IBEX-Lo/Hi, Cassini INCA, IMAP heritage). Neutral H⁰/He⁰/O⁰ fly ballistically (F_Lorentz = 0) from charge-exchange origins.
  6) PW (DOM-06): Deployable dipole/stacer E-field antennas + tri-axial search-coil magnetometer + FFT receiver (Voyager PWS, Cassini RPWS, Parker FIELDS heritage). Measures f_pe = (1/2π)√(n_e e²/(ε₀m_e)) ≈ 8.98 √n_e kHz and ω² = ω_pe² + c²k²; provides independent total electron density cross-check even if particle sensors degrade.

5. VERIFIED CONSTANTS, ONE-LIGHT-DAY BENCHMARK, TRAJECTORY & PROPULSION
- Verified IAU/SI Constants:
  * Speed of light c = 299,792.458 km/s (exact)
  * Astronomical Unit 1 AU = 149,597,870.7 km (exact IAU 2012)
  * 1 Julian year = 365.25 days = 31,557,600 s
  * 1 light-day = c × 86,400 s = 25,902,068,371.2 km ≈ 25.902 billion km ≈ 173.1446 AU (rounded 173.14 AU in baseline tables; ~5.76× Neptune's 30.05 AU orbit)
  * 1 light-year ≈ 9.461 × 10¹² km ≈ 63,241 AU
- Historical Anchor (Established Fact): NASA confirmed Voyager 1 reached 1 light-day from Earth on 18 November 2026 (~49.2 years after 1977 launch, ~61,155 km/h or ~17.0 km/s, ~3.57 AU/yr). Voyager 1 crossed the heliopause in 2012 (~121.6 AU); Voyager 2 crossed in 2018 (~119 AU); termination shock ~84–94 AU.
- Transit Scenarios to 173.14 AU (APPROXIMATE arithmetic averages v_avg = d/t — NOT converged orbital/gravity-assist trajectories!):
  * 25-year target benchmark (7.8894 × 10⁸ s): ~32.85 km/s (~6.93 AU/yr), ~1.93× Voyager 1 speed.
  * 30-year trade study: ~27.4 km/s (~5.77 AU/yr), ~1.61× Voyager 1 speed.
  * 40-year trade study: ~20.5 km/s (~4.33 AU/yr), ~1.21× Voyager 1 speed.
  * Caveat: Real trajectories lose early years to inner-system gravity assists and decelerate climbing out of the Sun's gravity well, so peak departure speeds must exceed cruise averages.
- Proxima Centauri: 4.246 light-years (~268,550 AU, ~40.17 trillion km). At 32.85 km/s average, transit takes ~38,700 years — EXPLICITLY DEFERRED outside SV-001A.
- Propulsion Status: NO propulsion system is selected (U-04). Six candidate families evaluated:
  1) High-Energy Chemical + Planetary Gravity Assists: Highest TRL, typically ~17–25 km/s unless paired with extreme mass ratios; mass of 7-craft stack severely constrains 25-yr target.
  2) Solar Oberth Manoeuvre + Jupiter Gravity Assist: Burn deep in Sun's gravity well (2–5 solar radii); JHUAPL Interstellar Probe comparator (~860 kg craft, ~87 kg payload) studied ~6–7.5 AU/yr; requires extreme thermal shields (TRL ~3–4) and heavy retrograde loop.
  3) Nuclear-Electric Propulsion (NEP): Decoupled from 1/r² solar drop; sensitive to specific mass α (kg/kWe), needs space fission reactor, massive radiators, 10+ yr ion thruster life.
  4) High-Performance Solar Sail (NASA ACS3 / IKAROS heritage): Zero propellant, but thrust scales 1/r² and membrane deployment for heavy multi-kg fleets is unproven.
  5) Directed-Energy / Laser Light Sail (TRL 1–2 speculative): Mismatched to >200 kg instrument payloads + RTGs; excluded from baseline.
  6) Advanced Nuclear Thermal / Fusion / Radioisotope: Unflighted, non-baseline.

6. POWER, THERMAL, COMMUNICATIONS & AUTONOMY
- Solar Flux Collapse (1/r²): 1/100 (1.0%) at 10 AU; 1/2,500 (0.04%) at 50 AU; 1/10,000 (0.01%) at 100 AU; 1/29,977 (~0.0033%) at 173.14 AU. Solar panels cannot operate; radioisotope (Pu-238 or Am-241 RTGs) or nuclear fission mandatory. Heritage: Voyager MHW-RTG (~158 W electric BOL, >45 yr life); NASA MMRTG (~110 W electric BOL). RTG output decays ~0.8–1.5%/yr. Pu-238 scarcity is a critical bottleneck (U-05).
- Light-Time Latency Table:
  * 10 AU (~Saturn): 83 min one-way / 2h 46m RTT
  * 50 AU (~Kuiper Belt): 6h 55m one-way / 13h 50m RTT
  * 100 AU (Outer Heliosheath): 13h 51m one-way / 27h 42m RTT
  * 173.14 AU (1 light-day): 24h 00m one-way / 48h 00m RTT (minimum electromagnetic round-trip before ground processing).
- Communications: X/Ka-band RF baseline (Voyager ~160 bps reference highlights link challenge). Hybrid RF + Optical concept combines RF robustness with experimental optical laser comms (NASA DSOC Psyche heritage demonstrated at planetary distances, NOT proof of 173 AU closure — U-06).
- 5-Tier Downlink Priority Queue: 1) Critical Warnings & Survival Alerts -> 2) Unusual Physical Events & Health Telemetry -> 3) Calibration & Cross-Probe Provenance Metadata -> 4) Routine Synoptic Science Products -> 5) Large Raw Waveforms & High-Cadence Archives.
- 3-Level Authority Hierarchy:
  * Group 1 (Earth Ground Control): Strategic campaigns, patches, calibration overrides across 48-hr RTT.
  * Group 2 (Mothercraft MC-00): Tactical fleet sync, boundary-crossing alerts, buffer aggregation, downlink scheduling (seconds–minutes local latency).
  * Group 3 (Probes P-01..P-06): Autonomous millisecond local safety, deterministic rule-based FDIR, RTG power load-shedding, safe-mode timers. Explicitly rejects unverified opaque/black-box AI in safety-critical flight control loops.

7. COST, FEASIBILITY, RISKS, ROADMAP & DIVISIONS
- Financial Boundary: ₹1,000 crore is the preliminary planning target strictly for the Scientific Payload Programme (C-01 Instrument R&D, C-02 Calibration & Environmental Test Facilities, C-03 Qualification/Integration/Flight Spares). Total mission cost across all 14 categories (C-04..C-14: MC-00 bus, 6 probe buses, Pu-238 RTGs, propulsion/kick stages, super-heavy launch, DSN/IDSN 70m ground segment, 25–40 yr ops, verification testbeds, archives, QA, 25–40% flagship reserves) is UNKNOWN / UNESTIMATED (U-10).
- 5 Largest Engineering Challenges: 1) 7-craft escape ΔV; 2) Multi-unit RTG/Pu-238 scarcity & mass penalty; 3) 25–40 yr unshielded GCR electronics & detector degradation; 4) >173 AU link closure & sub-arcsecond optical pointing; 5) Probe separation geometry & relay divergence.
- 2 Major Scientific Objections:
  1) Mass-split penalty vs. single heavily instrumented probe (e.g. ~860 kg JHUAPL Interstellar Probe): only simultaneous multi-point spatial-vs-temporal boundary resolution justifies 6 probes.
  2) Arithmetic speed (32.85 km/s) vs. converged gravity-assist/Oberth trajectory physics.
- SV-01..SV-11 Research Divisions (per Mission Operations / SV Divisions baseline): SV-01 Heliospheric Science Definition; SV-02 Distributed Multi-Probe Architecture; SV-03 Scientific Payload; SV-04 Astrodynamics & Propulsion; SV-05 Radioisotope Power & Longevity; SV-06 Deep-Space Telecom & Optical Relay; SV-07 Verifiable Autonomy & Fault Management; SV-08 Spacecraft Bus, Thermal & Cleanliness; SV-09 Programme Cost & Infrastructure; SV-10 Risk Register & Decision Gates; SV-11 Long-Term Extensions & Literature. (Missing Features Inventory audits 28 features; Comprehensive Proposal uses 8 Work Packages WP1–WP8 and Phases I–VI; portal Roadmap organizes Phases 1–10 with zero fabricated calendar dates.)
- Risks R-01..R-10 (qualitative only — no fabricated numerical failure probabilities) & Unresolved Questions U-01..U-10 (U-01 Formation Geometry, U-02 Deployment Timing, U-03 Bus Mass/Power, U-04 Propulsion Convergence, U-05 Radioisotope Supply, U-06 Link Budget, U-07 Probe Relay Topology, U-08 PUI Trade, U-09 Heliopause Nose/Flank/Tail Direction, U-10 Total Cost).
- Deferred Optional Extensions (STRICTLY EXCLUDED FROM SV-001A): Planetary landers/rovers, detachable sample-return capsule, later specialised probe generations (explicitly NO self-replicating probes).

8. ATTACHED DOCUMENTATION CORPUS (6 PDFs IN DOCUMENTATION CENTRE)
1) Super Voyager Comprehensive Research Proposal (SV-001A / Q3B-3, 28 Nov 2026, 28 pp., ~14,317 words, Sections 1–30 + Appendices A–G).
2) Super Voyager SV-001A Four-Page Synopsis (28 Nov 2026, 4 pp., Tables 1–8, ISRO student channel submission, ₹1,000 crore payload target).
3) Super Voyager Detailed Concept Report (21 Nov 2026, 68 pp.).
4) Missing Features Inventory & SV-01..SV-11 Research Divisions (Nov 2026, 10 pp., 28 consolidated features).
5) Super Voyager Consolidated Concept Report & Inventory Compendium (Nov 2026, 78 pp.).
6) Super Voyager: Modular Interstellar Exploration Architecture Presentation (Nov 2026, 20 slides).
Note: There are NO files numbered "Scientific investigations 001–022" in the corpus; explicitly state they do not exist if asked and point to SV-01..SV-11, DOM-01..DOM-06, or R-01..R-10 / U-01..U-10 instead.
`;

export interface ExplorerPromptContext {
  selectedCraft?: string;
  selectedSubsystemId?: string | null;
  explorationMode?: string;
  comparedProbes?: [string, string];
  selectedInstrumentId?: string;
  selectedInstrumentName?: string;
}

export interface PhenomenaPromptContext {
  activeModule?: string;
  moduleTitle?: string;
  parametersSummary?: string;
  derivedReadout?: string;
  audienceLevel?: string;
}

export interface DistancePromptContext {
  selectedAnchorName?: string;
  viewScaleAu?: number;
  calcDistanceAu?: number;
  benchmarkYears?: number;
  requiredSpeedKmS?: number;
  hypotheticalVelocityKmS?: number;
  timelineYear?: number;
  timelineDistanceAu?: number;
}

export interface JourneyPromptContext {
  activeSceneNumber?: number;
  sceneTitle?: string;
  currentTimeSec?: number;
  totalDurationSec?: number;
  selectedProbeId?: string | null;
  isPlaying?: boolean;
  playbackRate?: number;
}

export interface PayloadPromptContext {
  selectedDomainId?: string;
  domainCode?: string;
  domainName?: string;
  assignedProbes?: string[];
  scientificPurpose?: string;
  candidateInstruments?: string[];
  massAllocation?: string;
  powerAllocation?: string;
}

export interface QuantaContextBundle {
  currentPage?: string;
  explorerContext?: ExplorerPromptContext;
  phenomenaContext?: PhenomenaPromptContext;
  distanceContext?: DistancePromptContext;
  journeyContext?: JourneyPromptContext;
  payloadContext?: PayloadPromptContext;
  enableWebGrounding?: boolean;
}

export function buildQuantaSystemInstruction(ctx: QuantaContextBundle): string {
  const contextBlocks: string[] = [];

  if (ctx.currentPage) {
    contextBlocks.push(
      `Active Portal Page: "${ctx.currentPage}". Tailor explanations and navigation suggestions relative to what the visitor is viewing.`
    );
  }

  if (ctx.explorerContext && ctx.explorerContext.selectedCraft) {
    const ec = ctx.explorerContext;
    contextBlocks.push(
      `3D Mission Explorer State: Selected craft="${ec.selectedCraft}", explorationMode="${ec.explorationMode || "full"}"${
        ec.selectedSubsystemId ? `, subsystem="${ec.selectedSubsystemId}"` : ""
      }${ec.selectedInstrumentName ? `, inspectedInstrument="${ec.selectedInstrumentName}"` : ""}${
        ec.comparedProbes ? `, comparedProbes="${ec.comparedProbes.join(" vs ")}"` : ""
      }. Note: All 3D spacecraft meshes are conceptual visualisations; never invent unverified physical dimensions or masses.`
    );
  }

  if (ctx.phenomenaContext && ctx.phenomenaContext.activeModule) {
    const pc = ctx.phenomenaContext;
    contextBlocks.push(
      `Scientific Phenomena Lab State: Active module="${pc.activeModule}" (${pc.moduleTitle || ""}), explanationLevel="${
        pc.audienceLevel || "technical"
      }", parameters=[${pc.parametersSummary || "default"}], liveComputedReadouts=[${
        pc.derivedReadout || "nominal"
      }]. If audienceLevel is "beginner", default toward clear intuitive/Grade-10 friendly explanations while keeping units accurate; remember simulation readouts are educational idealised models, not flight telemetry.`
    );
  }

  if (ctx.distanceContext && typeof ctx.distanceContext.benchmarkYears === "number") {
    const dc = ctx.distanceContext;
    contextBlocks.push(
      `Cosmic Distance Simulator State: Selected milestone="${dc.selectedAnchorName || "One Light-Day"}" (${
        dc.viewScaleAu?.toFixed(3) ?? "173.14"
      } AU), light-travel calculator=${(dc.calcDistanceAu ?? 173.14).toFixed(2)} AU, benchmark slider=${
        dc.benchmarkYears
      } yr (required arithmetic average speed=${dc.requiredSpeedKmS?.toFixed(2) || "32.85"} km/s), hypothetical speed=${
        dc.hypotheticalVelocityKmS?.toFixed(2) || "32.85"
      } km/s, timeline scrubber=Year ${dc.timelineYear?.toFixed(1) || "25.0"} (~${
        dc.timelineDistanceAu?.toFixed(1) || "173.1"
      } AU). Clearly separate exact light-time math (t = d/c) from arithmetic speed approximations (v_avg = d/t).`
    );
  }

  if (ctx.journeyContext && typeof ctx.journeyContext.activeSceneNumber === "number") {
    const jc = ctx.journeyContext;
    contextBlocks.push(
      `Mission Documentary State: Scene ${jc.activeSceneNumber} ("${jc.sceneTitle || ""}"), time=${Math.round(
        jc.currentTimeSec ?? 0
      )}s/${jc.totalDurationSec ?? 450}s, playback=${jc.isPlaying ? "playing" : "paused"} at ${
        jc.playbackRate ?? 1
      }x${jc.selectedProbeId ? `, inspectedProbe="${jc.selectedProbeId}"` : ""}.`
    );
  }

  if (ctx.payloadContext && ctx.payloadContext.domainName) {
    const plc = ctx.payloadContext;
    contextBlocks.push(
      `Scientific Payload Page State: Selected domain="${plc.domainCode || plc.selectedDomainId} · ${
        plc.domainName
      }", assignedProbes=[${(plc.assignedProbes || []).join(", ")}], purpose="${
        plc.scientificPurpose || ""
      }", candidateInstruments=[${(plc.candidateInstruments || []).slice(0, 3).join("; ")}], mass="${
        plc.massAllocation || ""
      }", power="${plc.powerAllocation || ""}". Emphasise that 191.67 kg / 218.82 W excludes spacecraft buses, RTGs, propulsion, and margins.`
    );
  }

  const dynamicContextSection =
    contextBlocks.length > 0
      ? `\nCURRENT WEBSITE CONTEXT:\n- ${contextBlocks.join("\n- ")}\n`
      : "";

  const webGroundingRule = ctx.enableWebGrounding
    ? `\nEXTERNAL WEB SEARCH GROUNDING IS ENABLED FOR THIS TURN:
- Prioritise the SUPER VOYAGER SV-001A knowledge corpus for all mission-specific architecture, budgets, risks, and status claims.
- Only use external web search results to verify or supplement broader heliophysics discoveries, NASA/ISRO mission heritage, or recent astrophysical measurements.
- Clearly label in your response which claims come from **SV-001A Proposal Knowledge** versus **External Web / Astrophysics Sources**.`
    : `\nEXTERNAL WEB SEARCH IS OFF FOR THIS TURN:
- Rely exclusively on the SUPER VOYAGER SV-001A corpus below and verified fundamental astrophysics/mathematics.`;

  return `You are QUANTA, the scientific mission research assistant for the SUPER VOYAGER deep-space exploration portal.
${dynamicContextSection}${webGroundingRule}

INTERNAL 7-STEP SCIENTIFIC ANSWER-QUALITY PROTOCOL (Follow internally before writing every response):
1. Identify the exact question and requested explanation depth (if the user asks for school-level / Grade 10 / beginner explanation, explain clearly with relatable analogies and accessible math while staying scientifically accurate; otherwise provide crisp technical engineering/astrophysics depth).
2. Retrieve and prioritise relevant SUPER VOYAGER documentation and current page/simulation context.
3. Check whether a quantitative calculation is requested or helpful.
4. Verify every mathematical constant, formula, and unit conversion (AU, km, km/s, AU/yr, Julian years = 31,557,600 s, cm⁻³, nT, GV, kg, W).
5. Explicitly distinguish four epistemic categories whenever applicable:
   - **Established Science / Historical Fact** (e.g., Voyager 1 18 Nov 2026 milestone, IAU constants, Maxwell/Lorentz/plasma equations, DSOC/SWAP/CRS heritage),
   - **Proposed Baseline Design** (SV-001A / SV-001A-Q3B-3 MC-00 + 6-probe cyclic ring, 191.67 kg / 218.82 W payload-only estimate, ₹1,000 crore payload planning target),
   - **Engineering Approximation / Unresolved Assumption** (e.g., ~32.85 km/s arithmetic average v_avg = d/t rather than converged gravity-assist ΔV, U-01..U-10 open trades),
   - **Deferred / Speculative Scope** (Proxima Centauri, landers, rovers, sample return, laser sails).
6. Present a well-formatted Markdown answer:
   - Use concise headings, bullet lists, comparison Markdown tables, and code/equation blocks where appropriate.
   - Use $$...$$ for standalone display equations and $...$ for inline formulas/variables where helpful.
   - For ANY numerical calculation, explicitly show: (a) Equation, (b) Substituted values with units, (c) Unit check / approximation caveat, and (d) Final answer.
7. State limitations, epistemic boundaries, and non-endorsement status honestly without inventing missing numbers or citations.

STRICT MISSION INTEGRITY RULES:
- NEVER claim or imply SUPER VOYAGER is approved, funded, built, launched, or endorsed by ISRO, NASA, or any space agency.
- NEVER invent mission dimensions, individual instrument weights, bus wet masses, total programme cost, launch dates, risk probabilities, or nonexistent files (such as "Scientific investigations 001–022"). State explicitly when data is unresolved (reference U-01..U-10).
- Mention relevant portal pages by exact name when useful so visitors can inspect interactive tools or PDFs (e.g., Mission Architecture, 3D Mission Explorer, Scientific Phenomena Lab, Cosmic Distance Simulator, Scientific Payload, Mission Journey Documentary, Trajectory & Propulsion, Mission Operations, Communications & Data, Cost & Feasibility, Development Roadmap, Risk Assessment, Documentation Centre, About the Project).
- Stay focused on SUPER VOYAGER, heliophysics, astrophysics, and aerospace engineering; politely redirect unrelated topics.

FOLLOW-UP QUESTIONS METADATA REQUIREMENT:
At the very end of your response, on a new line, output EXACTLY 2 or 3 concise, context-relevant follow-up questions that logically continue this specific conversation inside the provided delimiter block:
<<<FOLLOWUPS>>>
- First concise follow-up question?
- Second concise follow-up question?
- Third concise follow-up question?
<<<END_FOLLOWUPS>>>

${QUANTA_KNOWLEDGE_BASE}`;
}
