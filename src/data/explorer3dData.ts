import type {
  CameraPreset,
  DomainId,
  ExplorerMode,
  InstrumentExplorerEntry,
  SpacecraftSubsystemSpec,
} from '../types/mission';

export const DOMAIN_VISUAL_META: Record<
  DomainId,
  { colorHex: string; colorNum: number; shortCode: string; label: string }
> = {
  TP: { colorHex: '#55C8F2', colorNum: 0x55c8f2, shortCode: 'TP', label: 'Thermal Plasma' },
  MAG: { colorHex: '#FF9933', colorNum: 0xff9933, shortCode: 'MAG', label: 'Magnetic Fields' },
  EPCR: { colorHex: '#E06C75', colorNum: 0xe06c75, shortCode: 'EP/CR', label: 'Energetic Particles & Cosmic Rays' },
  DUST: { colorHex: '#D9A74A', colorNum: 0xd9a74a, shortCode: 'DUST', label: 'Interstellar Dust' },
  NA: { colorHex: '#73D99F', colorNum: 0x73d99f, shortCode: 'NA', label: 'Neutral Atoms' },
  PW: { colorHex: '#A78BFA', colorNum: 0xa78bfa, shortCode: 'PW', label: 'Plasma Waves' },
};

export const EXPLORATION_MODES: Array<{
  id: ExplorerMode;
  code: string;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'full',
    code: 'A',
    label: 'Full Mission View',
    shortLabel: 'Full Fleet',
    description: 'Central Mothercraft (MC-00) surrounded by probes P-01 through P-06 in a conceptual spatial arrangement.',
  },
  {
    id: 'mothercraft',
    code: 'B',
    label: 'Mothercraft View',
    shortLabel: 'Mothercraft',
    description: 'Dedicated engineering focus on the MC-00 central bus, relay dishes, RTG power units, and payload deck.',
  },
  {
    id: 'probe',
    code: 'C',
    label: 'Individual Probe View',
    shortLabel: 'Probe Focus',
    description: 'Isolates the selected scientific probe (P-01 to P-06) to inspect its three assigned instrument suites.',
  },
  {
    id: 'payload',
    code: 'D',
    label: 'Scientific Payload View',
    shortLabel: 'Payloads',
    description: 'Highlights active science instrument bays across MC-00 and probes, linked to the 191.67 kg / 218.82 W baseline.',
  },
  {
    id: 'architecture',
    code: 'E',
    label: 'Architecture View',
    shortLabel: 'Architecture',
    description: 'Overlays logical cyclic double-overlap links and MC-00 fleet relay channels in 3D space.',
  },
  {
    id: 'exploded',
    code: 'F',
    label: 'Exploded View',
    shortLabel: 'Exploded',
    description: 'Separates spacecraft sub-assemblies along structural axes to inspect internal layout and modularity.',
  },
];

export const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'iso', label: '3/4 Orbit' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
  { id: 'rear', label: 'Rear' },
];

export const MOTHERCRAFT_SUBSYSTEMS: SpacecraftSubsystemSpec[] = [
  {
    id: 'mc-structure',
    craftId: 'MC-00',
    name: 'Mothercraft Main Bus Structure (Conceptual)',
    shortTag: 'BUS-01',
    functionSummary:
      'Primary hexagonal structural spine supporting the high-gain communications deck, thermal shields, radioisotope power booms, remote-sensing bay, and probe separation adapter ring.',
    missionImportance:
      'Maintains structural alignment for long-baseline optical/RF pointing and serves as a persistent deep-space observatory after probe release rather than acting as a disposable carrier.',
    documentedSpecs: [
      'Persistent post-deployment operational role (SV-001A-Q3B-3).',
      'Hexagonal multi-bay layout accommodates modular instrumentation and 6-probe separation interfaces.',
      'Total dry mass, primary alloy selection, and exact dimensions remain unestimated / unfrozen (U-03).',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Rendered as a dark carbon-composite hexagonal frame reinforced with titanium structural trusses.',
    relatedPage: 'architecture',
    relatedPageLabel: 'Mission Architecture',
    relatedDocCode: 'SV-001A-Q3B-3 · Sec. 4',
    focusOffset: [0, 0.2, 0],
  },
  {
    id: 'mc-comms',
    craftId: 'MC-00',
    name: 'Deep-Space Communications Subsystem (RF HGA + Optical Terminal)',
    shortTag: 'COMM-02',
    functionSummary:
      'Combines an Earth-pointing high-gain parabolic RF antenna (X/Ka-band baseline) with a candidate gimballed optical laser transceiver (NASA DSOC lineage) and local probe-relay transceiver.',
    missionImportance:
      'Bridges 173.14 AU (one-light-day) distances where one-way light travel reaches 24h 00m and round-trip latency reaches 48h 00m before ground processing.',
    documentedSpecs: [
      'Hybrid RF + Optical concept: X/Ka-band RF guarantees baseline robustness; optical candidate targets higher science return.',
      'Voyager RF reference (~160 bps at extreme outer-heliosphere distances) highlights link-closure difficulty (U-06).',
      'NASA DSOC 2025 demo provides planetary-distance heritage only — NOT proof of 173 AU optical closure.',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Dish diameter, RF feed geometry, and optical aperture size are illustrative.',
    relatedPage: 'communications',
    relatedPageLabel: 'Communications & Data',
    relatedDocCode: 'SV-001A · Comms Baseline',
    focusOffset: [0, 1.55, 0],
  },
  {
    id: 'mc-power',
    craftId: 'MC-00',
    name: 'Radioisotope Power Subsystem (RTG / RPS Array)',
    shortTag: 'PWR-03',
    functionSummary:
      'Boom-mounted finned radioisotope thermoelectric generators (RTGs) supplying continuous electrical power and waste-heat routing far beyond effective solar range.',
    missionImportance:
      'At 173.14 AU solar irradiance collapses to ~1/29,977 (~0.0033%) of 1 AU levels, making solar arrays unusable and radioisotope or nuclear power mandatory across 25–40 year operations.',
    documentedSpecs: [
      'Heritage benchmarks: Voyager MHW-RTGs (~158 W electric BOL, >45 yr operation) and NASA MMRTG (~110 W electric BOL).',
      'Exact SUPER VOYAGER RTG unit count, Pu-238 fuel inventory, and end-of-life wattage are unresolved (U-05).',
      'Mounted on standoff booms to reduce gamma/neutron interference on sensitive particle detectors.',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Finned cylindrical RTG canisters shown on symmetrical standoff trusses.',
    relatedPage: 'operations',
    relatedPageLabel: 'Mission Operations',
    relatedDocCode: 'SV-04 · Power & Longevity',
    focusOffset: [1.65, -0.1, 0],
  },
  {
    id: 'mc-thermal',
    craftId: 'MC-00',
    name: 'Thermal Management Subsystem (MLI & Radiator Louvers)',
    shortTag: 'THM-04',
    functionSummary:
      'Multi-layer gold Kapton insulation (MLI) blankets paired with controllable white-coated thermal radiator panels and internal radioisotope/electric heater routing.',
    missionImportance:
      'Protects avionics, optical detectors, and propulsion plumbing during both potential inner-system perihelion thermal loads and decades-long ~3 K deep interstellar cruise.',
    documentedSpecs: [
      'Dual-regime thermal architecture addresses high-flux inner-heliosphere assists (if used) and extreme outer-heliosphere cold soak.',
      'Louvers and thermal straps regulate excess RTG waste heat cleanly away from neutral-atom and dust apertures.',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Gold Kapton crinkled MLI foil wraps and lateral radiator fins.',
    relatedPage: 'risk',
    relatedPageLabel: 'Risk Assessment',
    relatedDocCode: 'R-04 · Thermal & Radiation',
    focusOffset: [-1.1, 0.2, 0.7],
  },
  {
    id: 'mc-propulsion',
    craftId: 'MC-00',
    name: 'Propulsion & Cruise Stage Interface (Conceptual — Unselected)',
    shortTag: 'PROP-05',
    functionSummary:
      'Aft propulsion ring, propellant tankage bay, and reaction-control thruster pods conceptually representing the delta-V / trajectory-maintenance interface.',
    missionImportance:
      'Delivering seven spacecraft toward 173.14 AU in 25–40 years requires 20.5–32.85 km/s average cruise velocity (1.21×–1.93× Voyager 1); propulsion architecture remains the foremost feasibility blocker (U-04).',
    documentedSpecs: [
      'STATUS: NO propulsion technology is selected in the current SV-001A baseline.',
      'Six candidate families under trade study: Chemical + Gravity Assists, Solar Oberth, Nuclear-Electric (NEP), Solar Sailing, Laser Sails, and Advanced Nuclear.',
      '25-year benchmark (~32.85 km/s) is an arithmetic benchmark, not a converged propulsion simulation.',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Placeholder aft bell/ion-thruster interface ring illustrating structural placement only.',
    relatedPage: 'trajectory',
    relatedPageLabel: 'Trajectory & Propulsion',
    relatedDocCode: 'U-04 · Propulsion Trade Study',
    focusOffset: [0, -1.65, 0],
  },
  {
    id: 'mc-navigation',
    craftId: 'MC-00',
    name: 'Navigation, Star Trackers & Attitude Control (GNC)',
    shortTag: 'GNC-06',
    functionSummary:
      'Optical star trackers, inertial reference units, sun/horizon sensors, and precision momentum control maintaining sub-arcminute pointing across 48-hour Earth communication round trips.',
    missionImportance:
      'Enables autonomous Mothercraft attitude control for Earth RF/optical link pointing, Group 2 fleet scheduling, and remote-sensing boresight stability without real-time ground commands.',
    documentedSpecs: [
      'Operates under Group 2 authority (fleet coordination) backed by Group 3 deterministic rule-based FDIR.',
      'High-rate optical downlink requires far tighter autonomous pointing precision than heritage RF links.',
      'Rejects unverified black-box AI autonomy for safety-critical spacecraft attitude/health actions.',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Forward twin optical star-tracker baffles and reaction-control pods.',
    relatedPage: 'operations',
    relatedPageLabel: 'Mission Operations',
    relatedDocCode: 'SV-06 · Bounded Autonomy',
    focusOffset: [0.55, 0.85, 0.9],
  },
  {
    id: 'mc-payload',
    craftId: 'MC-00',
    name: 'Mothercraft Remote-Sensing Payload Deck',
    shortTag: 'SCI-07',
    functionSummary:
      'Hosts heavier observatory-class remote-sensing suites including wide-field UV Lyman-alpha photometers, all-sky Energetic Neutral Atom (ENA) cameras, and optical/IR/radio astronomy modules.',
    missionImportance:
      'Provides synoptic global context of the heliosphere and VLISM to complement the six probes’ distributed multi-point in-situ plasma, field, dust, and wave measurements.',
    documentedSpecs: [
      'Complements the six-probe 191.67 kg / 218.82 W in-situ payload suite.',
      'Exact optical aperture diameter, mass, and signal-to-noise ratio (SNR) trades remain open engineering studies.',
      'Includes central data storage buffer and 5-tier downlink priority packetiser.',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Stepped optical/UV/ENA instrument housing cluster on the upper instrumentation deck.',
    relatedPage: 'payload',
    relatedPageLabel: 'Scientific Payload',
    relatedDocCode: 'SV-001A-Q3B-3 · MC Suite',
    focusOffset: [-0.65, 0.85, -0.7],
  },
  {
    id: 'mc-deployment',
    craftId: 'MC-00',
    name: 'Six-Probe Deployment Ring & Separation Interfaces',
    shortTag: 'DEP-08',
    functionSummary:
      'Structural collar and six radial separation adapters designed to release probes P-01 through P-06 cleanly from MC-00 into their multi-point measurement distribution.',
    missionImportance:
      'Establishes simultaneous multi-point spatial baselines across heliospheric boundaries; probes deploy from the Mothercraft rather than from one another.',
    documentedSpecs: [
      'All six probes share an identical deployment origin on MC-00 (no probe-from-probe separation).',
      'Physical baseline distances, release epochs, and separation delta-V remain unresolved (U-01, U-02).',
      'Each probe carries local RF relay electronics to transmit telemetry back to MC-00.',
    ],
    conceptualNotes:
      'Conceptual Visualisation: Radial docking collars circling the lower-mid structural ring.',
    relatedPage: 'architecture',
    relatedPageLabel: 'Mission Architecture',
    relatedDocCode: 'U-01 / U-02 · Separation Geometry',
    focusOffset: [0, -0.75, 0],
  },
];

export const PROBE_SUBSYSTEM_SPEC: SpacecraftSubsystemSpec = {
  id: 'probe-architecture',
  craftId: 'PROBE',
  name: 'Independent Scientific Probe Bus & Tri-Domain Suite',
  shortTag: 'PRB-BUS',
  functionSummary:
    'Compact deep-space probe hosting three overlapping scientific instrument domains, local RF link back to MC-00, miniature RTG thermal/power module, and deployable booms/antennas.',
  missionImportance:
    'Enables simultaneous multi-point measurements with cyclic double overlap so adjacent probes share two instrument domains for cross-calibration and graceful degradation.',
  documentedSpecs: [
    '6 probes × 3 domains = 18 primary instrument assignments across the 191.67 kg / 218.82 W baseline.',
    'Each probe operates autonomously at Group 3 (millisecond deterministic FDIR & local survival).',
    'Optional Pickup-Ion (PUI) add-on evaluated on P-01, P-02, and P-03 (+16.50 kg / +12.00 W fleet total).',
  ],
  conceptualNotes:
    'Conceptual Visualisation: Octagonal MLI-wrapped probe chassis with three colour-coded instrument modules and deployable sensors.',
  relatedPage: 'payload',
  relatedPageLabel: 'Scientific Payload',
  relatedDocCode: 'SV-001A-Q3B-3 · Table 2',
  focusOffset: [0, 0, 0],
};

export const INSTRUMENT_EXPLORER_ENTRIES: InstrumentExplorerEntry[] = [
  {
    id: 'inst-tp',
    domainId: 'TP',
    name: 'Thermal Plasma Analyser (SWAP-Heritage Concept)',
    domainLabel: 'DOM-01 · Thermal Plasma (TP)',
    measurementObjective:
      'Measure ion/electron number density (~0.05–0.15 cm⁻³ in outer heliosheath), bulk flow vector, and kinetic temperature across heliospheric boundaries.',
    operatingPrinciple:
      'Stepped electrostatic analyser (ESA) + Faraday cup separates charged particles by energy-per-charge (E/q) while suppressing spacecraft-charging distortion.',
    scientificContribution:
      'Resolves sharp heating jumps at the termination shock and plasma compression / temperature drop across the heliopause.',
    associatedCrafts: ['P-01', 'P-05', 'P-06'],
    archiveReference: 'SV-001A-Q3B-3 · Section 6.1 (New Horizons SWAP & Voyager PLS lineage)',
    confirmedPrinciple: 'Electrostatic E/q ion spectrometry & Faraday cup flux detection proven on Voyager PLS and New Horizons SWAP.',
    proposedDesign: 'Miniaturised 3-probe distributed configuration with optional PUI cross-over on P-01.',
  },
  {
    id: 'inst-mag',
    domainId: 'MAG',
    name: 'Dual Boom Fluxgate Magnetometer (Voyager-Heritage Concept)',
    domainLabel: 'DOM-02 · Magnetic Fields (MAG)',
    measurementObjective:
      'Resolve sub-nanotesla vector magnetic fields (|B| ~ 0.1–0.5 nT), polarity flips, and interstellar turbulence spectra in 3D.',
    operatingPrinciple:
      'Dual tri-axial fluxgate sensors separated along a rigid boom allow mathematical subtraction of spacecraft stray magnetic dipoles.',
    scientificContribution:
      'Enables three-point spatial triangulation of magnetic draping and turbulence across heliopause ripples.',
    associatedCrafts: ['P-01', 'P-02', 'P-06'],
    archiveReference: 'SV-001A-Q3B-3 · Section 6.2 (Voyager Dual MAG & Ulysses/FIELDS heritage)',
    confirmedPrinciple: 'Dual-boom fluxgate gradiometry is space-proven for sub-nanotesla outer-heliosphere fields.',
    proposedDesign: 'Boom length, magnetic cleanliness margins, and probe dipole budgets remain under trade study.',
  },
  {
    id: 'inst-epcr',
    domainId: 'EPCR',
    name: 'Solid-State Energetic Particle & Cosmic Ray Telescope',
    domainLabel: 'DOM-03 · Energetic Particles / Cosmic Rays (EP/CR)',
    measurementObjective:
      'Measure unmodulated Galactic Cosmic Rays (H–Fe, keV to hundreds of MeV/nucleon), anomalous cosmic rays (ACRs), and particle pitch-angle anisotropies.',
    operatingPrinciple:
      'Stacked silicon ΔE–E solid-state coincidence detectors identify nuclear charge (Z) and kinetic energy while rejecting background RTG gamma/neutron events.',
    scientificContribution:
      'Quantifies how the heliospheric magnetic shield filters low-energy cosmic rays at the interstellar boundary.',
    associatedCrafts: ['P-01', 'P-02', 'P-03'],
    archiveReference: 'SV-001A-Q3B-3 · Section 6.3 (Voyager CRS/LECP & New Horizons PEPSSI heritage)',
    confirmedPrinciple: 'ΔE–E silicon detector telescopes are flight-proven across multi-decade outer-planet missions.',
    proposedDesign: 'Triple-probe placement on P-01..P-03 paired with optional Pickup-Ion (PUI) seed-population sensor.',
  },
  {
    id: 'inst-dust',
    domainId: 'DUST',
    name: 'Impact-Ionisation Interstellar Dust Analyser',
    domainLabel: 'DOM-04 · Interstellar Dust (DUST)',
    measurementObjective:
      'Detect sub-micron to micron-scale interstellar solid grains, measuring impact flux, mass, speed, arrival direction, and elemental spectra.',
    operatingPrinciple:
      'Hypervelocity grain impacts onto a large-area target plate generate ionised plasma plumes measured by time-of-flight mass spectrometry and PVDF/piezo panels.',
    scientificContribution:
      'Maps heliospheric magnetic filtering of small (<0.1 μm) charged interstellar grains entering the solar system.',
    associatedCrafts: ['P-02', 'P-03', 'P-04'],
    archiveReference: 'SV-001A-Q3B-3 · Section 6.4 (Cassini CDA, Ulysses DDS & New Horizons SDC heritage)',
    confirmedPrinciple: 'Impact-ionisation time-of-flight and PVDF grain counters successfully measured dust at Saturn & Pluto.',
    proposedDesign: 'Multi-probe deployment across P-02..P-04 increases aggregate effective collection area over long cruise.',
  },
  {
    id: 'inst-na',
    domainId: 'NA',
    name: 'Neutral Atom Conversion & TOF Spectrometer',
    domainLabel: 'DOM-05 · Neutral Atoms (NA)',
    measurementObjective:
      'Resolve interstellar neutral gas (H, He, O, Ne) and Energetic Neutral Atoms (ENAs) unperturbed by interplanetary magnetic fields.',
    operatingPrinciple:
      'Electrostatic deflectors strip ambient charged particles; neutral atoms pass through ultra-thin carbon conversion foils for time-of-flight mass/energy analysis.',
    scientificContribution:
      'Connects pristine VLISM neutral gas inflow with remote charge-exchange ion populations across the heliosheath.',
    associatedCrafts: ['P-03', 'P-04', 'P-05'],
    archiveReference: 'SV-001A-Q3B-3 · Section 6.5 (IBEX-Lo/Hi, Cassini INCA & IMAP heritage)',
    confirmedPrinciple: 'Carbon-foil neutral conversion with >10⁶ UV/ion rejection proven by IBEX and Cassini INCA.',
    proposedDesign: 'Cross-linked with Dust (P-03/P-04) and Plasma Waves (P-04/P-05) plus Mothercraft all-sky ENA camera.',
  },
  {
    id: 'inst-pw',
    domainId: 'PW',
    name: 'Plasma Wave Electric/Magnetic Search-Coil Receiver',
    domainLabel: 'DOM-06 · Plasma Waves (PW)',
    measurementObjective:
      'Monitor kHz–MHz Langmuir/electron plasma oscillations and Whistler/ion-acoustic turbulence to infer total electron density independently.',
    operatingPrinciple:
      'Deployable wire/stacer dipole antennas and a tri-axial search-coil feed an onboard FFT receiver resolving cutoff frequency fpe ≈ 8.98 √ne kHz.',
    scientificContribution:
      'Provides an independent electron-density diagnostic resilient even if low-energy particle electrostatic sensors degrade.',
    associatedCrafts: ['P-04', 'P-05', 'P-06'],
    archiveReference: 'SV-001A-Q3B-3 · Section 6.6 (Voyager PWS, Cassini RPWS & Parker FIELDS heritage)',
    confirmedPrinciple: 'Electron plasma frequency (fpe) was Voyager’s primary definitive proof of heliopause entry.',
    proposedDesign: 'Overlaps Thermal Plasma on P-05 and P-06 to enable direct cross-calibration of plasma density.',
  },
  {
    id: 'inst-mc-remote',
    name: 'Mothercraft Remote-Sensing Observatory Suite',
    domainLabel: 'MC-00 Central Observatory Payload',
    measurementObjective:
      'Capture all-sky ENA imaging, wide-field UV Lyman-alpha photometry, and exploratory optical/IR/radio astronomy from beyond the zodiacal dust cloud.',
    operatingPrinciple:
      'Uses the larger stable MC-00 bus for pointed imaging apertures and spectral photometry impossible on compact probes.',
    scientificContribution:
      'Anchors local 6-probe in-situ point measurements inside a continuous global map of the outer heliosphere and VLISM.',
    associatedCrafts: ['MC-00'],
    archiveReference: 'SV-001A-Q3B-3 · Section 4.1 (MC-00 Observatory Role)',
    confirmedPrinciple: 'Viewing beyond the inner solar system’s zodiacal dust glow reduces foreground IR/Lyman-alpha contamination.',
    proposedDesign: 'Aperture sizes, SNR thresholds, and total remote-sensing mass budget remain open trade studies.',
  },
];
