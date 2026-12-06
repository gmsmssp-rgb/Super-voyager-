export interface SubtitleCue {
  id: number;
  sceneNumber: number;
  startSec: number;
  endSec: number;
  text: string;
}

export interface DocumentarySceneSpec {
  sceneNumber: number;
  chapterCode: string;
  chapterLabel: string;
  title: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  epistemicTag:
    | 'Scientific Context & Proposed Concept'
    | 'Conceptual Launch Visualisation'
    | 'Proposed Baseline Architecture (SV-001A)'
    | 'Illustrative Trajectory & Established Facts'
    | 'Proposed Performance Benchmark'
    | 'Proposed Long-Duration Concept'
    | 'SV-001A-Q3B-3 Cyclic Allocation'
    | 'Illustrative Educational Visualisation'
    | 'Conceptual Mission Conclusion';
  shortSummary: string;
  visualDirection: string;
  musicalCue: string;
  narrationScript: string;
  omniVideoPrompt: string;
  keyFacts: string[];
  subtitles: SubtitleCue[];
}

export interface MissionPhaseTimelineEntry {
  phaseCode: string;
  title: string;
  epistemicStatus: 'Documented Objective' | 'Hypothetical Timing — Unresolved';
  timingLabel: string;
  summary: string;
}

export const DOCUMENTARY_TOTAL_DURATION_SEC = 450; // 7 min 30 sec continuous documentary

export const DOCUMENTARY_SCENES: DocumentarySceneSpec[] = [
  {
    sceneNumber: 1,
    chapterCode: '01',
    chapterLabel: '01 — The Vision',
    title: 'Scene 1 · The Vision',
    startSec: 0,
    endSec: 50,
    durationSec: 50,
    epistemicTag: 'Scientific Context & Proposed Concept',
    shortSummary:
      'Opens in darkness, revealing Earth, the Sun, and the outer Solar System while introducing SUPER VOYAGER’s one-light-day within 25 years objective.',
    visualDirection:
      'Fade from deep black to Earth limb illumination, pan to solar corona and planetary orbital rings, reveal SUPER VOYAGER title and 25-year one-light-day objective.',
    musicalCue: 'Mysterious, deep-space atmospheric drone in D minor with slow harmonic swells.',
    narrationScript:
      'Beyond the familiar orbits of our planets lies an unseen frontier—the boundary where the Sun’s magnetic bubble meets the cold, tenuous wind of interstellar space. Only two human-made spacecraft, Voyager 1 and Voyager 2, have ever crossed that threshold, operating with single-point instruments launched nearly half a century ago. SUPER VOYAGER is an independently developed deep-space mission concept designed to study that frontier with a distributed seven-spacecraft fleet—and to pursue an ambitious conceptual benchmark: reaching one light-day from Earth within twenty-five years.',
    omniVideoPrompt:
      'Continuous 16:9 aerospace documentary opening: begin on pure deep-space blackness, slowly illuminate Earth’s crescent blue atmosphere in subtle orbital rim light, camera smoothly glides backward to reveal the distant bright Sun and thin cyan orbital paths of the Solar System. Crisp scientific typography fades in cleanly: SUPER VOYAGER. Photorealistic NASA/ISRO documentary lighting, restrained dark navy and gold accents, zero sci-fi neon clutter.',
    keyFacts: [
      'Independently developed student research concept (SV-001A / SV-001A-Q3B-3)',
      'Not yet approved, funded, or constructed',
      'Primary conceptual benchmark: One light-day (~173.14 AU) within 25 years',
    ],
    subtitles: [
      {
        id: 1,
        sceneNumber: 1,
        startSec: 1.5,
        endSec: 11.5,
        text: 'Beyond the familiar orbits of our planets lies an unseen frontier—where the Sun’s magnetic bubble meets the cold wind of interstellar space.',
      },
      {
        id: 2,
        sceneNumber: 1,
        startSec: 12.0,
        endSec: 23.0,
        text: 'Only Voyager 1 and Voyager 2 have crossed that threshold, carrying single-point instruments launched nearly half a century ago.',
      },
      {
        id: 3,
        sceneNumber: 1,
        startSec: 23.5,
        endSec: 36.0,
        text: 'SUPER VOYAGER is an independently proposed deep-space mission concept: a distributed seven-spacecraft observatory designed to sample multiple interstellar points simultaneously.',
      },
      {
        id: 4,
        sceneNumber: 1,
        startSec: 36.5,
        endSec: 48.5,
        text: 'Its defining performance benchmark is bold yet strictly conceptual: reaching one light-day from Earth within twenty-five years.',
      },
    ],
  },
  {
    sceneNumber: 2,
    chapterCode: '02',
    chapterLabel: '02 — The Launch',
    title: 'Scene 2 · The Launch',
    startSec: 50,
    endSec: 100,
    durationSec: 50,
    epistemicTag: 'Conceptual Launch Visualisation',
    shortSummary:
      'Conceptual multi-stage heavy-lift launch sequence: countdown, engine ignition, atmospheric ascent, stage separation, and spacecraft deployment.',
    visualDirection:
      'Launchpad floodlights, T-10 countdown overlay, bright engine ignition plume, tracking camera through blue-to-black atmospheric transition, clean stage separation, fairing jettison revealing MC-00 stack.',
    musicalCue: 'Controlled orchestral percussion and brass-inspired pulse building through liftoff and stage separation.',
    narrationScript:
      'Every journey to the outer heliosphere begins against Earth’s deep gravity well. Because the SUPER VOYAGER baseline has not yet selected a specific launch vehicle or propulsion stage, this sequence represents a conceptual heavy-lift ascent. Following ignition and climb through the upper atmosphere, spent booster stages fall away cleanly. High above Earth’s curvature, protective payload fairings separate—exposing the integrated seven-craft stack to the vacuum of space.',
    omniVideoPrompt:
      'Continuous 16:9 aerospace documentary launch sequence: unmarked white-and-slate conceptual multi-stage heavy rocket standing on an ocean-coast launchpad at twilight. T-minus countdown concludes, bright amber-white main engines ignite with billowing exhaust clouds, camera tracks upward as sky shifts from deep twilight blue to starry black vacuum. Upper stage separates smoothly and twin payload fairing halves open away to reveal an octagonal gold-Kapton spacecraft with stowed probes.',
    keyFacts: [
      'Launch vehicle & upper stage propulsion remain open trade studies (U-04)',
      'Conceptual visualisation only—no specific rocket agency vehicle asserted',
      'Seven-spacecraft composite stack protected inside payload fairing during ascent',
    ],
    subtitles: [
      {
        id: 5,
        sceneNumber: 2,
        startSec: 51.5,
        endSec: 62.5,
        text: 'Every journey toward the outer heliosphere begins against Earth’s gravity well. Because no launch vehicle is selected in the baseline, this ascent is strictly conceptual.',
      },
      {
        id: 6,
        sceneNumber: 2,
        startSec: 63.0,
        endSec: 75.5,
        text: 'At ignition, engines lift the conceptual heavy-lift stack clear of the launch tower, climbing rapidly through a thinning atmosphere.',
      },
      {
        id: 7,
        sceneNumber: 2,
        startSec: 76.0,
        endSec: 87.5,
        text: 'Above the Karman boundary, lower booster stages separate cleanly to shed spent structural mass.',
      },
      {
        id: 8,
        sceneNumber: 2,
        startSec: 88.0,
        endSec: 98.5,
        text: 'Twin fairing shells drift open into darkness, deploying the integrated SUPER VOYAGER spacecraft into deep-space departure.',
      },
    ],
  },
  {
    sceneNumber: 3,
    chapterCode: '03',
    chapterLabel: '03 — Spacecraft Initialisation',
    title: 'Scene 3 · Spacecraft Initialisation',
    startSec: 100,
    endSec: 150,
    durationSec: 50,
    epistemicTag: 'Proposed Baseline Architecture (SV-001A)',
    shortSummary:
      'Independent checkout of Mothercraft MC-00: structural alignment, high-gain dish lock with Earth, autonomous Group 2 systems activation, and cruise start.',
    visualDirection:
      'Close orbital tracking of octagonal gold-MLI Mothercraft MC-00; high-gain dish slewing gently toward distant Earth, optical/RF link beam lock, solar/star-tracker alignment before deep cruise.',
    musicalCue: 'Crisp electronic telemetry chimes layered over calm expansive synth strings.',
    narrationScript:
      'Free of its launch vehicle, the central Mothercraft—designated MC-00—begins autonomous checkout. Unlike a disposable carrier rocket, MC-00 is built to operate throughout the entire multi-decade mission as an independent scientific observatory and deep-space communications relay. Star trackers orient its high-gain antenna toward Earth, establishing initial command telemetry and synchronizing precision clocks as the stack accelerates into interplanetary cruise.',
    omniVideoPrompt:
      'Consistent octagonal gold-foil and dark carbon-composite spacecraft (Mothercraft MC-00) with large parabolic white high-gain dish antenna, six compact hexagonal micro-probes docked cleanly around its lower truss ring, and twin cylindrical RTG booms. Gentle attitude thruster attitude alignment over distant curved Earth limb; subtle cyan optical communication lock beam extends toward Earth. Clean photorealistic engineering documentary rendering.',
    keyFacts: [
      'MC-00 acts as observatory, high-gain relay, data aggregator & Group 2 authority',
      'Bus dry mass, exact structure & RTG output remain open design trades (U-03, U-05)',
      'Probes remain docked cleanly aboard MC-00 during inner cruise phase',
    ],
    subtitles: [
      {
        id: 9,
        sceneNumber: 3,
        startSec: 101.5,
        endSec: 112.5,
        text: 'Free of the upper stage, the central Mothercraft—MC-00—begins autonomous orbital checkout.',
      },
      {
        id: 10,
        sceneNumber: 3,
        startSec: 113.0,
        endSec: 125.5,
        text: 'Rather than a disposable carrier, MC-00 is a permanent remote-sensing observatory, data aggregator, and high-gain relay hub for the fleet.',
      },
      {
        id: 11,
        sceneNumber: 3,
        startSec: 126.0,
        endSec: 138.0,
        text: 'Attitude control aligns its parabolic antenna and star trackers with Earth, locking initial telemetry and precision timekeeping.',
      },
      {
        id: 12,
        sceneNumber: 3,
        startSec: 138.5,
        endSec: 148.5,
        text: 'With onboard health verified, the seven-spacecraft stack enters outward interplanetary cruise.',
      },
    ],
  },
  {
    sceneNumber: 4,
    chapterCode: '04',
    chapterLabel: '04 — Journey Through the Solar System',
    title: 'Scene 4 · Journey Through the Solar System',
    startSec: 150,
    endSec: 200,
    durationSec: 50,
    epistemicTag: 'Illustrative Trajectory & Established Facts',
    shortSummary:
      'Outward cruise past planetary orbital zones as the Sun dims, crossing conceptual Termination Shock (~84–94 AU) and Heliopause (~119–122 AU) shells.',
    visualDirection:
      'Wide astronomical tracking shot: SUPER VOYAGER stack gliding past scaled orbital paths (inner system -> Jupiter/Saturn/Neptune orbits), Solar System shrinking behind, glowing translucent Heliopause shell ahead.',
    musicalCue: 'Expansive, awe-inspiring ambient synth pads with gentle deep-space pulse.',
    narrationScript:
      'Over years of outward flight, Earth and the inner planets dwindle into pale points near a shrinking Sun. Sunlight weakens by the inverse-square law, dropping to one-ten-thousandth of Earth intensity by one hundred astronomical units—making radioisotope power essential. Ahead lies the heliosphere’s outer frontier: the termination shock near ninety AU and the heliopause around one hundred twenty AU, where solar plasma yields to the Very Local Interstellar Medium.',
    omniVideoPrompt:
      'Wide deep-space documentary tracking shot continuing outward with the identical gold-and-carbon Mothercraft MC-00 spacecraft. Behind the spacecraft, the Solar System shrinks into faint concentric orbital rings around a distant bright Sun. Ahead, subtle glowing cyan-and-amber translucent spherical boundary waves represent the conceptual termination shock and heliopause leading into starry interstellar darkness. Zero undocumented planet flyby claims.',
    keyFacts: [
      'Solar flux collapses by 1/r² (0.01% at 100 AU; 0.0033% at 173.14 AU)',
      'Voyager 1 & 2 crossed the heliopause near ~121.6 AU (2012) and ~119 AU (2018)',
      'Gravity assists remain a propulsion trade study—no fixed flyby itinerary is assumed',
    ],
    subtitles: [
      {
        id: 13,
        sceneNumber: 4,
        startSec: 151.5,
        endSec: 162.5,
        text: 'As years of outward cruise accumulate, Earth and the planetary orbits recede behind a rapidly dimming Sun.',
      },
      {
        id: 14,
        sceneNumber: 4,
        startSec: 163.0,
        endSec: 175.5,
        text: 'By one hundred astronomical units, solar irradiance drops ten-thousand-fold—requiring radioisotope or nuclear power for sustained instrument operations.',
      },
      {
        id: 15,
        sceneNumber: 4,
        startSec: 176.0,
        endSec: 188.5,
        text: 'Ahead lies the boundary explored first by Voyager: the termination shock near ninety AU and the heliopause near one hundred twenty AU.',
      },
      {
        id: 16,
        sceneNumber: 4,
        startSec: 189.0,
        endSec: 198.5,
        text: 'Beyond that magnetic frontier begins the cold, unexplored expanse of the Very Local Interstellar Medium.',
      },
    ],
  },
  {
    sceneNumber: 5,
    chapterCode: '05',
    chapterLabel: '05 — One-Light-Day Benchmark',
    title: 'Scene 5 · The One-Light-Day Benchmark',
    startSec: 200,
    endSec: 255,
    durationSec: 55,
    epistemicTag: 'Proposed Performance Benchmark',
    shortSummary:
      'Live telemetry crosses 173.14 AU (25.9 billion km), highlighting the proposed 25-year benchmark (~32.85 km/s avg) alongside Voyager 1’s 18 Nov 2026 milestone.',
    visualDirection:
      'Deep-space tracking with rising AU/km/light-time counter; golden milestone ring flares cleanly as display reads ONE LIGHT-DAY ≈ 25.9 BILLION KILOMETRES and PROPOSED BENCHMARK: ONE LIGHT-DAY WITHIN 25 YEARS.',
    musicalCue: 'Emotional, resonant string harmonics rising to a crystalline milestone chord.',
    narrationScript:
      'At twenty-five point nine billion kilometres—one hundred seventy-three astronomical units—even a beam of light requires twenty-four full hours to cross from spacecraft to Earth. On eighteen November twenty-twenty-six, NASA’s Voyager 1 became the first human artifact to reach one light-day, nearly forty-nine years after launch. SUPER VOYAGER sets a far faster conceptual benchmark: reaching one light-day within twenty-five years, requiring an average speed near thirty-two point eight five kilometres per second—an unachieved performance target, not yet a converged trajectory.',
    omniVideoPrompt:
      'Cinematic medium shot of the identical Mothercraft MC-00 cruising smoothly across starry interstellar darkness as a delicate luminous golden spherical grid plane representing 173.14 AU passes cleanly over the spacecraft. Clean documentary telemetry text overlay reads ONE LIGHT-DAY ≈ 25.9 BILLION KILOMETRES. Earth is a tiny distant pale star behind. Calm inspiring NASA documentary tone.',
    keyFacts: [
      '1 light-day = 25,902,068,371.2 km ≈ 173.14 AU (24h one-way / 48h RTT)',
      'Historical fact: Voyager 1 reached 1 light-day on 18 Nov 2026 (~49.2 yr post-launch)',
      'Proposed benchmark: ~32.85 km/s arithmetic avg over 25 yr (propulsion unresolved U-04)',
    ],
    subtitles: [
      {
        id: 17,
        sceneNumber: 5,
        startSec: 201.5,
        endSec: 213.5,
        text: 'At 25.9 billion kilometres—173.14 astronomical units—a radio signal moving at the speed of light takes 24 hours to reach Earth.',
      },
      {
        id: 18,
        sceneNumber: 5,
        startSec: 214.0,
        endSec: 226.5,
        text: 'Voyager 1 reached this one-light-day threshold on 18 November 2026, nearly 49 years after launch at 17 kilometres per second.',
      },
      {
        id: 19,
        sceneNumber: 5,
        startSec: 227.0,
        endSec: 241.0,
        text: 'SUPER VOYAGER proposes an illustrative benchmark of one light-day within 25 years—requiring an average cruise speed near 32.85 kilometres per second.',
      },
      {
        id: 20,
        sceneNumber: 5,
        startSec: 241.5,
        endSec: 253.5,
        text: 'This benchmark defines the mission’s propulsion ambition, not an already validated capability or converged flight trajectory.',
      },
    ],
  },
  {
    sceneNumber: 6,
    chapterCode: '06',
    chapterLabel: '06 — Extended Mothercraft Operations',
    title: 'Scene 6 · Extended Mothercraft Operations',
    startSec: 255,
    endSec: 300,
    durationSec: 45,
    epistemicTag: 'Proposed Long-Duration Concept',
    shortSummary:
      'Years advance along an illustrative timeline while MC-00 performs remote UV/ENA sensing, Group 2 fault-tolerant processing, and priority-queued Earth downlinks.',
    visualDirection:
      'Orbital close-ups around MC-00 remote-sensing turret, optical laser/RF relay pulses beaming intermittently toward distant Earth, autonomous timeline marker advancing toward planned deployment readiness.',
    musicalCue: 'Focused, steady rhythmic arpeggio conveying decades of autonomous deep-space endurance.',
    narrationScript:
      'Across a two-day round-trip signal delay, Earth cannot micromanage real-time spacecraft events. Group 2 autonomy aboard MC-00 handles data prioritization, fault protection, and remote-sensing observations—mapping interstellar hydrogen Lyman-alpha glow and all-sky neutral atoms while conserving scarce power. By combining wide-field remote sensing on the Mothercraft with localized in-situ probes, SUPER VOYAGER bridges global sky maps with direct particle measurements as the fleet approaches deployment readiness.',
    omniVideoPrompt:
      'Atmospheric close-up camera orbit around the identical Mothercraft MC-00 in interstellar space: UV and ENA remote-sensing optical turret subtly scans the sky while its white parabolic high-gain dish pulses faint cyan telemetry waves toward distant Earth. Dark navy cosmic dust background, restrained scientific accuracy, zero invented internal schematics.',
    keyFacts: [
      '48-hour round-trip light-time at 173.14 AU necessitates bounded autonomy',
      'Deterministic rule-based FDIR rejects unverified black-box AI for spacecraft survival',
      'Exact deployment timing & separation ΔV remain unresolved study items (U-01, U-02)',
    ],
    subtitles: [
      {
        id: 21,
        sceneNumber: 6,
        startSec: 256.5,
        endSec: 267.5,
        text: 'With a 48-hour round-trip communication delay at one light-day, ground controllers cannot manage minute-by-minute spacecraft faults.',
      },
      {
        id: 22,
        sceneNumber: 6,
        startSec: 268.0,
        endSec: 280.0,
        text: 'MC-00 conducts independent UV and neutral-atom remote sensing while managing deterministic fault protection and priority-queued Earth downlinks.',
      },
      {
        id: 23,
        sceneNumber: 6,
        startSec: 280.5,
        endSec: 290.5,
        text: 'Wide-field Mothercraft observations provide global context for the direct local measurements its probes are designed to gather.',
      },
      {
        id: 24,
        sceneNumber: 6,
        startSec: 291.0,
        endSec: 298.5,
        text: 'At an undetermined target threshold along the outer cruise, the fleet prepares for sequential six-probe separation.',
      },
    ],
  },
  {
    sceneNumber: 7,
    chapterCode: '07',
    chapterLabel: '07 — Six-Probe Deployment',
    title: 'Scene 7 · Deployment of the Six Probes',
    startSec: 300,
    endSec: 365,
    durationSec: 65,
    epistemicTag: 'SV-001A-Q3B-3 Cyclic Allocation',
    shortSummary:
      'Cinematic highlight: P1 through P6 separate sequentially from MC-00, displaying their exact cyclic double-overlap payload allocations without inventing deployment ΔV.',
    visualDirection:
      'Hero separation sequence: each hexagonal probe (P1, P2, P3, P4, P5, P6) cleanly detaches from MC-00 with dedicated spotlight focus and 3-domain telemetry readout before moving outward.',
    musicalCue: 'Dramatic yet disciplined percussive pulse with shimmering separation transients for P1–P6.',
    narrationScript:
      'From the central Mothercraft, six independent probes—P1 through P6—separate in sequence, each carrying three scientific domains in a cyclic double-overlap ring. P1 measures Thermal Plasma, Magnetic Fields, and Energetic Particles & Cosmic Rays. P2 carries Magnetic Fields, Energetic Particles, and Interstellar Dust. P3 investigates Energetic Particles, Dust, and Neutral Atoms. P4 carries Dust, Neutral Atoms, and Plasma Waves. P5 monitors Neutral Atoms, Plasma Waves, and Thermal Plasma. Finally, P6 measures Plasma Waves, Thermal Plasma, and Magnetic Fields—creating triple redundancy and continuous cross-calibration across every adjacent probe pair.',
    omniVideoPrompt:
      'Hero cinematic sequence of the identical Mothercraft MC-00 in interstellar space as six compact hexagonal gold-and-carbon probes cleanly labeled P1, P2, P3, P4, P5, and P6 detach sequentially outward along gentle radial separation paths, maintaining consistent metallic Kapton foil and titanium boom detailing. Dramatic directional key lighting against deep-space stars.',
    keyFacts: [
      'Total 6-probe payload baseline: 191.67 kg / 218.82 W (excludes spacecraft buses)',
      '18 primary assignments: 3 domains per probe, every domain on 3 probes',
      'Adjacent probes share 2 domains for cross-calibration & graceful fault survival',
    ],
    subtitles: [
      {
        id: 25,
        sceneNumber: 7,
        startSec: 301.5,
        endSec: 311.5,
        text: 'One after another, six independent scientific probes separate from MC-00 along conceptual outward trajectories.',
      },
      {
        id: 26,
        sceneNumber: 7,
        startSec: 312.0,
        endSec: 320.5,
        text: 'Probe P1 carries Thermal Plasma, Magnetic Fields, and Energetic Particles & Cosmic Rays.',
      },
      {
        id: 27,
        sceneNumber: 7,
        startSec: 321.0,
        endSec: 329.5,
        text: 'Probe P2 shares Magnetic Fields and Cosmic Rays, adding Interstellar Dust detection.',
      },
      {
        id: 28,
        sceneNumber: 7,
        startSec: 330.0,
        endSec: 338.5,
        text: 'Probe P3 pairs Energetic Particles and Interstellar Dust with Neutral Atom imaging.',
      },
      {
        id: 29,
        sceneNumber: 7,
        startSec: 339.0,
        endSec: 347.5,
        text: 'Probe P4 combines Interstellar Dust, Neutral Atoms, and Plasma Wave diagnostics.',
      },
      {
        id: 30,
        sceneNumber: 7,
        startSec: 348.0,
        endSec: 356.0,
        text: 'Probe P5 tracks Neutral Atoms, Plasma Waves, and Thermal Plasma.',
      },
      {
        id: 31,
        sceneNumber: 7,
        startSec: 356.5,
        endSec: 363.5,
        text: 'Completing the cyclic ring, Probe P6 carries Plasma Waves, Thermal Plasma, and Magnetic Fields.',
      },
    ],
  },
  {
    sceneNumber: 8,
    chapterCode: '08',
    chapterLabel: '08 — Distributed Scientific Exploration',
    title: 'Scene 8 · Distributed Scientific Exploration',
    startSec: 365,
    endSec: 410,
    durationSec: 45,
    epistemicTag: 'Illustrative Educational Visualisation',
    shortSummary:
      'All six probes and MC-00 sample distinct corridors simultaneously alongside illustrative physics animations of plasma, fields, cosmic rays, dust, neutrals, and waves.',
    visualDirection:
      'Multi-probe formation flying outward with subtle colored illustrative wavefields, magnetic flux arcs, and particle streams around each craft while cyan relay beams link back to MC-00.',
    musicalCue: 'Calm, luminous, futuristic ambient synthesizer textures.',
    narrationScript:
      'Spread across separate conceptual corridors, the seven spacecraft transform single-point deep-space sampling into a multi-point observatory. As illustrative particle streams, draped magnetic field lines, interstellar dust, neutral atoms, and plasma waves wash past the fleet, overlapping instruments on neighbouring probes cross-calibrate faint signals and isolate transient shocks from permanent interstellar gradients. Meanwhile, MC-00 continues independent remote observations and relays aggregated fleet science homeward.',
    omniVideoPrompt:
      'Wide cinematic formation shot of Mothercraft MC-00 and probes P1 through P6 cruising along diverging conceptual corridors in deep space. Subtle translucent educational cyan plasma filaments, amber magnetic field curves, and faint golden dust trajectories flow cleanly past the probes without obscuring the spacecraft hardware. Documentary style, labelled conceptual visualisation.',
    keyFacts: [
      'Physics overlays are strictly illustrative—no actual mission telemetry exists',
      'Multi-point baselines separate spatial interstellar structure from time-varying shocks',
      'MC-00 aggregates probe telemetry into a 5-tier priority downlink queue',
    ],
    subtitles: [
      {
        id: 32,
        sceneNumber: 8,
        startSec: 366.5,
        endSec: 377.5,
        text: 'Cruising along distinguishable conceptual corridors, the seven spacecraft convert single-point sampling into distributed multi-point sensing.',
      },
      {
        id: 33,
        sceneNumber: 8,
        startSec: 378.0,
        endSec: 389.5,
        text: 'These illustrative plasma, magnetic-field, dust, cosmic-ray, neutral-atom, and wave overlays depict physical phenomena rather than collected data.',
      },
      {
        id: 34,
        sceneNumber: 8,
        startSec: 390.0,
        endSec: 408.5,
        text: 'Overlapping domain pairs allow neighbouring probes to verify faint interstellar signals while MC-00 relays priority data back toward Earth.',
      },
    ],
  },
  {
    sceneNumber: 9,
    chapterCode: '09',
    chapterLabel: '09 — The Future of Exploration',
    title: 'Scene 9 · The Future of Exploration',
    startSec: 410,
    endSec: 450,
    durationSec: 40,
    epistemicTag: 'Conceptual Mission Conclusion',
    shortSummary:
      'Gradual wide deep-space pullback uniting MC-00 and P1–P6 against the interstellar horizon, resolving into the SUPER VOYAGER emblem and closing motto.',
    visualDirection:
      'Slow majestic camera pullback encompassing MC-00 and all six probes P1–P6 fading gracefully into the vast starfield; SUPER VOYAGER emblem and closing title emerge cleanly.',
    musicalCue: 'Inspiring, resolved orchestral/synth finale sustaining on a luminous warm chord.',
    narrationScript:
      'Reaching one light-day within twenty-five years remains an engineering frontier still demanding breakthroughs in propulsion, power longevity, deep-space communications, and mass integration. Yet by reimagining outer-heliosphere exploration as a resilient, distributed network rather than a solitary spacecraft, SUPER VOYAGER offers a structured conceptual blueprint for how humanity might next listen to the interstellar medium. Beyond the Solar System. Towards a new frontier of scientific exploration.',
    omniVideoPrompt:
      'Sweeping majestic final pullback in deep interstellar space showing Mothercraft MC-00 and the six distant probes P1–P6 framed cleanly against subtle Milky Way star clouds. Slow fade into deep-space navy frame displaying the clean geometric SUPER VOYAGER emblem and title: BEYOND THE SOLAR SYSTEM. TOWARDS A NEW FRONTIER OF SCIENTIFIC EXPLORATION.',
    keyFacts: [
      'Authored by M.S. Srihari · Srihari Research Laboratory (SSRL)',
      '10 open engineering questions (U-01–U-10) & 8 work packages define next-stage studies',
      'BEYOND THE SOLAR SYSTEM. TOWARDS A NEW FRONTIER OF SCIENTIFIC EXPLORATION.',
    ],
    subtitles: [
      {
        id: 35,
        sceneNumber: 9,
        startSec: 411.5,
        endSec: 424.0,
        text: 'Reaching one light-day within 25 years remains an engineering challenge awaiting breakthroughs in propulsion, power longevity, and deep-space links.',
      },
      {
        id: 36,
        sceneNumber: 9,
        startSec: 424.5,
        endSec: 437.5,
        text: 'By framing outer-heliosphere science as a distributed seven-craft observatory, SUPER VOYAGER proposes a disciplined blueprint for future interstellar studies.',
      },
      {
        id: 37,
        sceneNumber: 9,
        startSec: 438.0,
        endSec: 448.5,
        text: 'SUPER VOYAGER — Beyond the Solar System. Towards a new frontier of scientific exploration.',
      },
    ],
  },
];

export const ALL_DOCUMENTARY_SUBTITLES: SubtitleCue[] = DOCUMENTARY_SCENES.flatMap(
  (s) => s.subtitles
);

export const DOCUMENTARY_MISSION_TIMELINE: MissionPhaseTimelineEntry[] = [
  {
    phaseCode: 'PHASE A',
    title: 'Concept Definition & Pre-Phase A Architecture',
    epistemicStatus: 'Documented Objective',
    timingLabel: 'SV-001A Baseline (2026)',
    summary:
      'Define MC-00 + six-probe cyclic double-overlap allocation (191.67 kg / 218.82 W instrument estimate) and resolve propulsion, bus mass, and RTG trades.',
  },
  {
    phaseCode: 'PHASE B',
    title: 'Conceptual Launch & Deep-Space Escape Injection',
    epistemicStatus: 'Hypothetical Timing — Unresolved',
    timingLabel: 'Illustrative Launch Year T+0',
    summary:
      'Conceptual heavy-lift ascent, stage separation, and spacecraft stack deployment into deep-space escape regime (launch vehicle & ΔV architecture unselected: U-04).',
  },
  {
    phaseCode: 'PHASE C',
    title: 'Mothercraft Initialisation & Inner/Outer Heliosphere Cruise',
    epistemicStatus: 'Hypothetical Timing — Unresolved',
    timingLabel: 'Illustrative T+0 to T+15 Years',
    summary:
      'MC-00 conducts independent remote UV/ENA sensing, validates autonomous Group 2 FDIR across increasing light-time latency, and traverses outer planetary orbital zones.',
  },
  {
    phaseCode: 'PHASE D',
    title: 'Heliopause Crossing & One-Light-Day Benchmark Window',
    epistemicStatus: 'Documented Objective',
    timingLabel: 'Target ≤ 25 Years (~173.14 AU)',
    summary:
      'Proposed performance objective to reach 1 light-day (~25.9 billion km) within 25 years (~32.85 km/s arithmetic avg), compared against Voyager 1 (~49.2 years).',
  },
  {
    phaseCode: 'PHASE E',
    title: 'Sequential Six-Probe Deployment & Distributed VLISM Science',
    epistemicStatus: 'Hypothetical Timing — Unresolved',
    timingLabel: 'Deployment Threshold Unresolved (U-01 / U-02)',
    summary:
      'P1–P6 deploy sequentially from MC-00 into independent corridors, conducting cross-calibrated multi-point measurements across TP, MAG, EP/CR, DUST, NA, and PW.',
  },
];

function formatVttTimestamp(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.floor(totalSec % 60);
  const ms = Math.round((totalSec - Math.floor(totalSec)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

export function buildWebVttTranscript(): string {
  const lines = ['WEBVTT', ''];
  ALL_DOCUMENTARY_SUBTITLES.forEach((cue) => {
    lines.push(String(cue.id));
    lines.push(`${formatVttTimestamp(cue.startSec)} --> ${formatVttTimestamp(cue.endSec)}`);
    lines.push(cue.text);
    lines.push('');
  });
  return lines.join('\n');
}

export function buildSrtTranscript(): string {
  const lines: string[] = [];
  ALL_DOCUMENTARY_SUBTITLES.forEach((cue) => {
    lines.push(String(cue.id));
    lines.push(
      `${formatVttTimestamp(cue.startSec).replace('.', ',')} --> ${formatVttTimestamp(cue.endSec).replace('.', ',')}`
    );
    lines.push(cue.text);
    lines.push('');
  });
  return lines.join('\n');
}
