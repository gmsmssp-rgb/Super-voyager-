import type {
  CostCategory,
  DomainId,
  FeasibilityRow,
  NavItem,
  ProbeSpec,
  PropulsionOption,
  ReferenceEntry,
  ResearchDocumentEntry,
  RiskItem,
  RoadmapPhase,
  ScientificDomain,
  UnresolvedQuestion,
} from '../types/mission';

export const MISSION_META = {
  name: 'SUPER VOYAGER',
  tagline: 'EXPLORING THE NEXT FRONTIER.',
  descriptor: 'A Distributed Multi-Probe Deep-Space Exploration Concept.',
  baselineCode: 'SV-001A / SV-001A-Q3B-3',
  author: 'M.S. Srihari',
  organisation: 'Srihari Research Laboratory (SSRL)',
  proposalDate: '28 November 2026',
  conceptReportDate: '21 November 2026',
  mandatoryFooterDisclaimer:
    'SUPER VOYAGER is an independently developed deep-space mission concept. All mission architectures, technical descriptions and visualisations presented here are conceptual unless explicitly identified otherwise.',
  nonEndorsementStatement:
    'SUPER VOYAGER is an independent conceptual student research proposal prepared by M.S. Srihari (Srihari Research Laboratory, SSRL). While a concise four-page synopsis was submitted through ISRO’s student research idea channel for preliminary technical evaluation, the concept holds no official approval, sponsorship, collaboration, funding, or endorsement from ISRO, NASA, or any other space agency.',
};

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    group: 'mission',
    summary: 'Mission identity, concept overview, and entry points.',
  },
  {
    id: 'overview',
    label: 'Mission Overview',
    shortLabel: 'Overview',
    group: 'mission',
    summary: 'Vision, primary vs. secondary objectives, and three-tier architecture.',
  },
  {
    id: 'motivation',
    label: 'Scientific Motivation',
    shortLabel: 'Science',
    group: 'mission',
    summary: 'Outer heliosphere boundaries, VLISM physics, and open questions.',
  },
  {
    id: 'journey',
    label: 'Mission Journey Documentary',
    shortLabel: 'Mission Journey',
    group: 'mission',
    summary: 'Nine-scene cinematic documentary from Earth launch to one light-day and six-probe deployment.',
  },
  {
    id: 'architecture',
    label: 'Mission Architecture',
    shortLabel: 'Architecture',
    group: 'systems',
    summary: 'Mothercraft plus six-probe cyclic double-overlap configuration.',
  },
  {
    id: 'explorer',
    label: '3D Mission Explorer',
    shortLabel: '3D Explorer',
    group: 'systems',
    summary: 'Interactive Three.js spacecraft lab: Mothercraft, probes P-01–P-06, subsystems, and payloads.',
  },
  {
    id: 'phenomena',
    label: 'Scientific Phenomena Lab',
    shortLabel: 'Phenomena Lab',
    group: 'systems',
    summary: 'Six interactive 2D/3D heliophysics & interstellar simulations linked to probes P-01–P-06.',
  },
  {
    id: 'distance',
    label: 'Cosmic Distance Simulator',
    shortLabel: 'Distance Sim',
    group: 'systems',
    summary: 'Logarithmic scale explorer, light-travel calculator, and one-light-day trajectory benchmark.',
  },
  {
    id: 'payload',
    label: 'Scientific Payload',
    shortLabel: 'Payload',
    group: 'systems',
    summary: 'Six primary instrument domains, SWAP/RTG heritage, and PUI trade.',
  },
  {
    id: 'trajectory',
    label: 'Trajectory & Propulsion',
    shortLabel: 'Trajectory',
    group: 'systems',
    summary: 'One-light-day benchmark speeds and propulsion family assessment.',
  },
  {
    id: 'operations',
    label: 'Mission Operations',
    shortLabel: 'Operations',
    group: 'systems',
    summary: 'Three-level authority hierarchy, bounded autonomy, and SV divisions.',
  },
  {
    id: 'communications',
    label: 'Communications & Data',
    shortLabel: 'Comms & Data',
    group: 'systems',
    summary: 'Light-time latency, hybrid RF/Optical downlink, and priority queues.',
  },
  {
    id: 'cost',
    label: 'Cost & Feasibility',
    shortLabel: 'Feasibility',
    group: 'programme',
    summary: '₹1,000 crore payload planning target, cost categories, and feasibility matrix.',
  },
  {
    id: 'roadmap',
    label: 'Development Roadmap',
    shortLabel: 'Roadmap',
    group: 'programme',
    summary: 'Ten-phase progression and SV-001A staged engineering gates.',
  },
  {
    id: 'risk',
    label: 'Risk Assessment',
    shortLabel: 'Risks',
    group: 'programme',
    summary: 'Ten risk categories, mitigation paths, and U-01 to U-10 open questions.',
  },
  {
    id: 'documentation',
    label: 'Documentation Centre',
    shortLabel: 'Documents',
    group: 'reference',
    summary: 'Downloadable source PDFs, baseline archives, and verified citations.',
  },
  {
    id: 'about',
    label: 'About the Project',
    shortLabel: 'About',
    group: 'reference',
    summary: 'Author attribution, SSRL research scope, and transparency disclosures.',
  },
];

export const PAYLOAD_BUDGET_SUMMARY = {
  baselineProbesMassKg: 191.67,
  baselineProbesPowerW: 218.82,
  puiDeltaMassKg: 16.5,
  puiDeltaPowerW: 12.0,
  puiMassIncreasePct: 8.61,
  puiPowerIncreasePct: 5.48,
  augmentedProbesMassKg: 208.17,
  augmentedProbesPowerW: 230.82,
  domainCount: 6,
  probeCount: 6,
  domainsPerProbe: 3,
  totalPrimaryAssignments: 18,
  disclaimer:
    'Figures represent preliminary payload-instrument estimates across the six scientific probes only (SV-001A-Q3B-3). Spacecraft buses, propulsion stages, RTG power systems, thermal insulation, structural frames, radiation shielding, communication transponders, and system margins remain unestimated.',
};

export const SCIENTIFIC_DOMAINS: Record<DomainId, ScientificDomain> = {
  TP: {
    id: 'TP',
    code: 'DOM-01 · TP',
    name: 'Thermal Plasma',
    shortName: 'Thermal Plasma',
    probes: ['P-01', 'P-05', 'P-06'],
    scientificPurpose:
      'Characterise bulk solar-wind and interstellar plasma density, flow velocity, temperature anisotropy, and boundary heating across the termination shock, heliosheath, heliopause, and Very Local Interstellar Medium (VLISM).',
    measurementObjectives: [
      'Resolve bulk proton and alpha-particle energy-per-charge spectra across supersonic solar wind and subsonic heliosheath regimes.',
      'Detect sharp density jumps and velocity shears across heliopause current sheets using simultaneous multi-probe crossings.',
      'Track thermal equilibration and plasma compression variations in the outer heliosheath beyond 120–173 AU.',
    ],
    physicalQuantities: [
      'Ion & electron number density (cm⁻³)',
      'Bulk flow speed and deflection vector (km/s)',
      'Kinetic temperature & thermal pressure (K, eV)',
      'Energy-per-charge (E/q) ion flux distributions',
    ],
    candidateInstruments: [
      'Compact electrostatic analyser (ESA) paired with Faraday cup (New Horizons SWAP miniaturisation heritage).',
      'Retarding potential analyser (RPA) for low-energy thermal interstellar ions.',
      'Optional Pickup-Ion (PUI) sensor extension evaluated for probes P-01 to P-03 (+16.50 kg / +12.00 W fleet delta).',
    ],
    engineeringChallenges: [
      'Detecting ultra-low plasma densities (~0.05–0.15 cm⁻³) in the outer heliosheath without spacecraft-charging interference.',
      'Maintaining clean field-of-view apertures away from RTG thermal plumes and thruster exhaust.',
      'Ensuring high-voltage sweep stability over 25+ years of deep-space thermal cycling.',
    ],
    calibrationRequirements: [
      'Ground plasma-beam energy/geometric-factor calibration prior to launch.',
      'In-flight spacecraft potential tracking and cross-probe baseline intercalibration between P-01, P-05, and P-06.',
    ],
    technologicalHeritage: [
      'New Horizons SWAP (Solar Wind Around Pluto) instrument architecture.',
      'Voyager 1 & 2 PLS (Plasma Science) boundary measurement legacy.',
    ],
    developmentConsiderations:
      'Selected as a primary domain on three probes to maintain continuous cross-calibration even if one probe experiences a high-voltage supply fault.',
    preliminaryMassKg: 'Sub-allocation within 191.67 kg fleet payload baseline (exact per-unit mass pending)',
    preliminaryPowerW: 'Sub-allocation within 218.82 W fleet payload baseline (exact per-unit power pending)',
  },
  MAG: {
    id: 'MAG',
    code: 'DOM-02 · MAG',
    name: 'Magnetic Fields',
    shortName: 'Magnetic Fields',
    probes: ['P-01', 'P-02', 'P-06'],
    scientificPurpose:
      'Measure vector magnetic-field magnitude, polarity reversals, heliospheric current-sheet draping, and interstellar turbulence scales across multiple spatial baselines simultaneously.',
    measurementObjectives: [
      'Distinguish local transient magnetic ripples from true heliopause draping transitions via three-point triangulation.',
      'Quantify magnetic-field power spectra and compressible vs. Alfvénic fluctuations in the VLISM.',
      'Provide local field geometry essential for interpreting energetic-particle pitch-angle anisotropy.',
    ],
    physicalQuantities: [
      'Three-axis vector magnetic field B = (Bx, By, Bz) in nT',
      'Total field magnitude |B| and fluctuation variance',
      'Magnetic field elevation and azimuthal draping angles',
    ],
    candidateInstruments: [
      'Dual-sensor tri-axial fluxgate magnetometer mounted along a rigid deployable boom for spacecraft dipole cancellation.',
      'Optional scalar helium or optically pumped reference sensor if mass/power budget permits.',
    ],
    engineeringChallenges: [
      'Measuring sub-nanotesla interstellar fields (~0.1–0.5 nT) in the presence of RTG, harness, and avionics stray fields.',
      'Strict spacecraft magnetic cleanliness programme (non-magnetic alloys, twisted-pair harnesses, zero-moment current loops).',
      'Reliable boom deployment and structural stiffness over multi-decade cruise.',
    ],
    calibrationRequirements: [
      'Pre-launch Helmholtz-coil magnetic characterisation and spacecraft swing testing.',
      'Periodic calibration rolls in cruise to remove sensor zero-level drift and boom thermal twist.',
    ],
    technologicalHeritage: [
      'Voyager Dual Low/High Field Magnetometers (MAG).',
      'Parker Solar Probe FIELDS and Aditya-L1 / Ulysses fluxgate boom configurations.',
    ],
    developmentConsiderations:
      'Dual-sensor boom placement is standard practice; boom length and probe magnetic cleanliness rules remain open engineering trade studies.',
    preliminaryMassKg: 'Sub-allocation within 191.67 kg fleet payload baseline (boom + dual sensors pending)',
    preliminaryPowerW: 'Sub-allocation within 218.82 W fleet payload baseline',
  },
  EPCR: {
    id: 'EPCR',
    code: 'DOM-03 · EP/CR',
    name: 'Energetic Particles & Cosmic Rays',
    shortName: 'Energetic Particles / Cosmic Rays',
    probes: ['P-01', 'P-02', 'P-03'],
    scientificPurpose:
      'Resolve the unmodulated Galactic Cosmic Ray (GCR) spectrum outside the heliospheric shield alongside anomalous cosmic rays (ACRs) and shock-accelerated energetic ions and electrons.',
    measurementObjectives: [
      'Measure the drop-off of heliospheric energetic particles and simultaneous surge of low-energy GCRs at the heliopause.',
      'Determine elemental composition, energy spectra (keV to hundreds of MeV/nucleon), and pitch-angle anisotropies.',
      'Compare GCR modulation gradients simultaneously across probes P-01, P-02, and P-03.',
    ],
    physicalQuantities: [
      'Differential ion and electron flux (particles · cm⁻² · s⁻¹ · sr⁻¹ · MeV⁻¹)',
      'Nuclear charge (Z) elemental composition (H through Fe)',
      'Directional pitch-angle anisotropy distributions',
    ],
    candidateInstruments: [
      'Solid-state silicon detector telescope (ΔE–E coincidence stack) with shared electronics and isolated front-end channels.',
      'Low-energy magnetospheric/heliospheric particle spectrometer for keV–MeV suprathermal tails.',
    ],
    engineeringChallenges: [
      'Sustaining detector junction integrity and low leakage current after decades of cosmic-ray displacement damage.',
      'Separating internal RTG gamma/neutron background from true ambient low-flux energetic electrons.',
      'Shared electronics packaging with strict electrical fault isolation per sensor head.',
    ],
    calibrationRequirements: [
      'Accelerator ion-beam and relativistic electron energy calibration prior to integration.',
      'In-flight coincidence threshold monitoring and internal pulser linearity checks.',
    ],
    technologicalHeritage: [
      'Voyager Cosmic Ray Subsystem (CRS) & Low-Energy Charged Particle (LECP) instruments.',
      'IBEX / IMAP and New Horizons PEPSSI compact particle telescopes.',
    ],
    developmentConsiderations:
      'Optional Pickup-Ion (PUI) sensors are specifically studied on P-01–P-03 alongside EP/CR to close the suprathermal seed-population gap.',
    preliminaryMassKg: 'Sub-allocation within 191.67 kg fleet payload baseline (+16.50 kg fleet if PUI selected)',
    preliminaryPowerW: 'Sub-allocation within 218.82 W fleet payload baseline (+12.00 W fleet if PUI selected)',
  },
  DUST: {
    id: 'DUST',
    code: 'DOM-04 · DUST',
    name: 'Interstellar Dust',
    shortName: 'Interstellar Dust',
    probes: ['P-02', 'P-03', 'P-04'],
    scientificPurpose:
      'Sample sub-micron to micron-scale interstellar dust grains penetrating the heliosphere, revealing grain mass distribution, arrival velocity vector, electric charge, and bulk chemical signatures.',
    measurementObjectives: [
      'Distinguish interstellar grains streaming along the VLISM inflow direction from residual outer-solar-system Kuiper Belt dust.',
      'Quantify heliospheric magnetic-field filtering of small (<0.1 μm) charged interstellar grains.',
      'Characterise impact-ionisation chemical spectra of pristine interstellar solids where feasible.',
    ],
    physicalQuantities: [
      'Dust grain impact rate and cumulative flux (m⁻² · s⁻¹)',
      'Grain mass (g), impact speed (km/s), and arrival direction',
      'Impact-ionisation mass/charge spectral lines',
    ],
    candidateInstruments: [
      'Large-area PVDF or impact-ionisation time-of-flight dust analyser (Cassini CDA / Europa Clipper SUDA lineage).',
      'Acoustic/piezo micro-meteoroid momentum detector panel.',
    ],
    engineeringChallenges: [
      'Extremely sparse interstellar dust flux demanding maximal effective collection area under severe probe mass constraints.',
      'Distinguishing genuine hypervelocity micro-impacts from thermal creaks or cosmic-ray false triggers.',
      'Preventing micrometeoroid puncture of sensitive electronics behind the target plate.',
    ],
    calibrationRequirements: [
      'Electrostatic dust-accelerator impact calibration across iron, silicate, and carbon analogue particles.',
      'Coincidence noise-floor verification during quiet cruise intervals.',
    ],
    technologicalHeritage: [
      'Ulysses & Galileo Dust Detection System (DDS).',
      'Cassini Cosmic Dust Analyzer (CDA) and New Horizons SDC.',
    ],
    developmentConsiderations:
      'Carried by P-02, P-03, and P-04 to accumulate statistically meaningful multi-probe grain counts across long cruise durations.',
    preliminaryMassKg: 'Sub-allocation within 191.67 kg fleet payload baseline',
    preliminaryPowerW: 'Sub-allocation within 218.82 W fleet payload baseline',
  },
  NA: {
    id: 'NA',
    code: 'DOM-05 · NA',
    name: 'Neutral Atoms',
    shortName: 'Neutral Atoms',
    probes: ['P-03', 'P-04', 'P-05'],
    scientificPurpose:
      'Measure Energetic Neutral Atoms (ENAs) and interstellar neutral gas (H, He, O) crossing the heliopause unimpeded by magnetic fields to probe remote charge-exchange physics and VLISM composition.',
    measurementObjectives: [
      'Resolve neutral gas flow velocity, temperature, and density variations with increasing distance beyond 100 AU.',
      'Map ENA flux spectra across multiple energy bands to trace global heliosheath ion populations.',
      'Separate interstellar neutral atoms from heliospheric charge-exchange secondary populations.',
    ],
    physicalQuantities: [
      'Differential ENA and neutral gas flux (cm⁻² · s⁻¹ · sr⁻¹ · keV⁻¹)',
      'Neutral species identity (H, He, O, Ne) and energy spectrum',
      'Inflow vector and thermal velocity dispersion',
    ],
    candidateInstruments: [
      'Compact neutral-atom time-of-flight mass spectrometer with ultra-thin carbon-foil conversion surface (IBEX / IMAP-Lo / JENI heritage).',
      'Ultraviolet photometric reference channel (coordinated with Mothercraft remote sensing).',
    ],
    engineeringChallenges: [
      'Suppressing intense UV photon background (Lyman-α glow) and charged-particle contamination by >10⁶.',
      'Carbon-foil pinhole survival during launch vibration and 25-year thermal/micrometeoroid exposure.',
      'Tight boresight pointing stability required for directional neutral-inflow binning.',
    ],
    calibrationRequirements: [
      'Low-energy neutral beam calibration of conversion efficiency and angular response.',
      'Periodic background/dark-count subtraction using electrostatic charged-particle deflectors.',
    ],
    technologicalHeritage: [
      'IBEX-Lo / IBEX-Hi neutral atom imagers.',
      'Cassini INCA and NASA IMAP instrument suite.',
    ],
    developmentConsiderations:
      'Paired with Dust and Plasma Waves across P-03, P-04, and P-05 to link neutral gas ionization directly to local wave turbulence.',
    preliminaryMassKg: 'Sub-allocation within 191.67 kg fleet payload baseline',
    preliminaryPowerW: 'Sub-allocation within 218.82 W fleet payload baseline',
  },
  PW: {
    id: 'PW',
    code: 'DOM-06 · PW',
    name: 'Plasma Waves',
    shortName: 'Plasma Waves',
    probes: ['P-04', 'P-05', 'P-06'],
    scientificPurpose:
      'Monitor electric and magnetic wave oscillations across kHz–MHz bands—including electron plasma oscillations—to measure local electron density independently and detect interstellar shock precursors.',
    measurementObjectives: [
      'Detect Langmuir/electron plasma oscillations excited by solar transient shocks propagating into the VLISM.',
      'Infer total electron density directly from plasma frequency fpe ≈ 8.98 √ne kHz, cross-checking Thermal Plasma sensors.',
      'Characterise Whistler, Langmuir, and ion-acoustic wave turbulence across the heliopause boundary layer.',
    ],
    physicalQuantities: [
      'Electric field spectral density E(f) in V² · m⁻² · Hz⁻¹',
      'Wave-magnetic field component B(f) via search-coil antenna',
      'Local plasma cutoff frequency & electron density inference (cm⁻³)',
    ],
    candidateInstruments: [
      'Deployable dipole/monopole wire or stacer electric-field antennas with low-noise preamplifiers.',
      'Tri-axial search-coil magnetometer coupled to onboard FFT/waveform receiver.',
    ],
    engineeringChallenges: [
      'Self-generated electromagnetic interference (EMI) from DC–DC converters, reaction wheels, and onboard clocks masking faint microvolt plasma lines.',
      'Antenna deployment reliability and spacecraft potential coupling in ultra-tenuous plasma.',
      'Data compression required to downsample high-rate waveforms over deep-space links.',
    ],
    calibrationRequirements: [
      'Clean-room EMI/EMC radiated susceptibility testing and frequency-response sweep.',
      'In-flight cross-calibration of plasma-frequency-derived ne against Thermal Plasma (TP) probes P-05 and P-06.',
    ],
    technologicalHeritage: [
      'Voyager 1 & 2 Plasma Wave Subsystem (PWS) — primary indicator of Voyager heliopause crossings.',
      'Cassini RPWS and Parker Solar Probe FIELDS.',
    ],
    developmentConsiderations:
      'Critically complements Thermal Plasma sensors on P-05 and P-06 because plasma-frequency lines remain measurable even when particle detectors degrade or stall.',
    preliminaryMassKg: 'Sub-allocation within 191.67 kg fleet payload baseline',
    preliminaryPowerW: 'Sub-allocation within 218.82 W fleet payload baseline',
  },
};

export const PROBE_FLEET: ProbeSpec[] = [
  {
    id: 'P-01',
    name: 'Probe 01',
    domains: ['TP', 'MAG', 'EPCR'],
    domainNames: ['Thermal Plasma', 'Magnetic Fields', 'Energetic Particles / Cosmic Rays'],
    adjacentOverlapLeft: { probeId: 'P-06', shared: ['TP', 'MAG'] },
    adjacentOverlapRight: { probeId: 'P-02', shared: ['MAG', 'EPCR'] },
    roleSummary:
      'Anchored in core heliospheric plasma-field-particle physics; carries optional Pickup-Ion (PUI) sensor candidate.',
    puiCandidate: true,
    angleDeg: -90,
  },
  {
    id: 'P-02',
    name: 'Probe 02',
    domains: ['MAG', 'EPCR', 'DUST'],
    domainNames: ['Magnetic Fields', 'Energetic Particles / Cosmic Rays', 'Interstellar Dust'],
    adjacentOverlapLeft: { probeId: 'P-01', shared: ['MAG', 'EPCR'] },
    adjacentOverlapRight: { probeId: 'P-03', shared: ['EPCR', 'DUST'] },
    roleSummary:
      'Bridges magnetic-particle dynamics with charged interstellar dust filtering; optional PUI candidate.',
    puiCandidate: true,
    angleDeg: -30,
  },
  {
    id: 'P-03',
    name: 'Probe 03',
    domains: ['EPCR', 'DUST', 'NA'],
    domainNames: ['Energetic Particles / Cosmic Rays', 'Interstellar Dust', 'Neutral Atoms'],
    adjacentOverlapLeft: { probeId: 'P-02', shared: ['EPCR', 'DUST'] },
    adjacentOverlapRight: { probeId: 'P-04', shared: ['DUST', 'NA'] },
    roleSummary:
      'Links non-thermal cosmic rays, solid interstellar grains, and neutral atom populations; optional PUI candidate.',
    puiCandidate: true,
    angleDeg: 30,
  },
  {
    id: 'P-04',
    name: 'Probe 04',
    domains: ['DUST', 'NA', 'PW'],
    domainNames: ['Interstellar Dust', 'Neutral Atoms', 'Plasma Waves'],
    adjacentOverlapLeft: { probeId: 'P-03', shared: ['DUST', 'NA'] },
    adjacentOverlapRight: { probeId: 'P-05', shared: ['NA', 'PW'] },
    roleSummary:
      'Focuses on neutral interstellar inflow, solid grain impacts, and radio/plasma-wave turbulence.',
    puiCandidate: false,
    angleDeg: 90,
  },
  {
    id: 'P-05',
    name: 'Probe 05',
    domains: ['NA', 'PW', 'TP'],
    domainNames: ['Neutral Atoms', 'Plasma Waves', 'Thermal Plasma'],
    adjacentOverlapLeft: { probeId: 'P-04', shared: ['NA', 'PW'] },
    adjacentOverlapRight: { probeId: 'P-06', shared: ['PW', 'TP'] },
    roleSummary:
      'Connects neutral charge-exchange products with plasma-wave density diagnostics and bulk thermal plasma.',
    puiCandidate: false,
    angleDeg: 150,
  },
  {
    id: 'P-06',
    name: 'Probe 06',
    domains: ['PW', 'TP', 'MAG'],
    domainNames: ['Plasma Waves', 'Thermal Plasma', 'Magnetic Fields'],
    adjacentOverlapLeft: { probeId: 'P-05', shared: ['PW', 'TP'] },
    adjacentOverlapRight: { probeId: 'P-01', shared: ['TP', 'MAG'] },
    roleSummary:
      'Closes the cyclic double-overlap ring by uniting wave diagnostics, thermal plasma, and vector magnetometry.',
    puiCandidate: false,
    angleDeg: 210,
  },
];

export const MOTHERCRAFT_SPEC = {
  designation: 'MC-00 (Mothercraft)',
  role: 'Central Observatory, Fleet Coordinator, Long-Haul Relay, and Deep-Space Archive',
  coreResponsibilities: [
    'Hosts heavier remote-sensing instruments (wide-field optical/UV Lyman-alpha photometry, heliospheric ENA imaging, long-baseline radio/plasma astronomy) unsuitable for compact probes.',
    'Maintains high-gain RF and/or optical deep-space communications back to Earth over >173 AU baselines.',
    'Aggregates, time-stamps, compresses, and prioritises multi-probe science packets during 48-hour Earth round-trip light delays.',
    'Executes fleet-level operational coordination (Group 2 authority) while leaving millisecond safety actions autonomous on each probe.',
  ],
  openEngineeringItems: [
    'Total dry mass, RTG electrical output, and high-gain antenna aperture remain unestimated.',
    'Probe release mechanism, separation timing, and inter-probe baseline distances (U-01) require dedicated trajectory and astrodynamics analysis.',
  ],
};

export const TRAJECTORY_BENCHMARKS = [
  {
    scenario: 'SUPER VOYAGER 25-Year Benchmark',
    durationYears: 25,
    distanceAU: 173.14,
    distanceKmBillion: 25.902,
    avgSpeedKmS: 32.85,
    avgSpeedAuYr: 6.93,
    voyagerRatio: '1.93× Voyager 1',
    note: 'Arithmetic ratio across 25.0 yr (7.8894 × 10⁸ s); does not represent a converged orbital trajectory.',
  },
  {
    scenario: 'SUPER VOYAGER 30-Year Trade Study',
    durationYears: 30,
    distanceAU: 173.14,
    distanceKmBillion: 25.902,
    avgSpeedKmS: 27.4,
    avgSpeedAuYr: 5.77,
    voyagerRatio: '1.61× Voyager 1',
    note: 'Intermediate cruise duration trade-off reducing peak C3 / ΔV demand.',
  },
  {
    scenario: 'SUPER VOYAGER 40-Year Trade Study',
    durationYears: 40,
    distanceAU: 173.14,
    distanceKmBillion: 25.902,
    avgSpeedKmS: 20.5,
    avgSpeedAuYr: 4.33,
    voyagerRatio: '1.21× Voyager 1',
    note: 'Approaches heritage gravity-assist escape speeds while testing 40+ year subsystem endurance.',
  },
  {
    scenario: 'Voyager 1 Historical Reference (18 Nov 2026)',
    durationYears: 49.2,
    distanceAU: 173.14,
    distanceKmBillion: 25.902,
    avgSpeedKmS: 17.0,
    avgSpeedAuYr: 3.57,
    voyagerRatio: '1.00× Baseline',
    note: 'Confirmed by NASA to have reached 1 light-day from Earth on 18 November 2026 (~61,155 km/h).',
  },
];

export const PROPULSION_OPTIONS: PropulsionOption[] = [
  {
    id: 'chem-ga',
    name: 'High-Energy Chemical Launch + Planetary Gravity Assists',
    maturity: 'Flight-Proven Heritage (Voyager, New Horizons, JHUAPL Study)',
    cruiseRegime: 'Typically ~17–25 km/s without solar Oberth; scales toward 6–7 AU/yr only with extreme mass ratio + Jupiter flyby.',
    advantages: [
      'Highest flight TRL across upper stages and outer-planet slingshot navigation.',
      'Predictable launch windows and minimal novel propulsion qualification risk.',
    ],
    limitations: [
      'Multi-spacecraft Mothercraft + 6-probe dry mass sharply limits achievable C3 even on super-heavy launch vehicles.',
      'Reaching 173.14 AU in ≤25 years (~6.93 AU/yr) is severely constrained for a heavy 7-craft stack.',
    ],
    verdict: 'Baseline fallback reference; compatible with 30–40 year scenarios or drastically mass-optimised stacks.',
  },
  {
    id: 'oberth',
    name: 'Solar Oberth Manoeuvre + Jupiter Gravity Assist',
    maturity: 'Low-to-Moderate Concept Readiness (Thermal shield TRL ~3–4 for high-ΔV burn)',
    cruiseRegime: 'Studied by JHUAPL Interstellar Probe concepts for ~6–7.5 AU/yr escape velocities.',
    advantages: [
      'Exploits deep solar gravity well perihelion burn (2–5 solar radii) to multiply asymptotic hyperbolic excess velocity.',
      'Potential pathway to ≥32.85 km/s using chemical or solid kick stages.',
    ],
    limitations: [
      'Extreme thermal flux (~hundreds of suns) requires heavy sacrificial carbon-carbon heat shields.',
      'Complex multi-year retrograde Jupiter loop adds mass, risk, and trajectory sensitivity.',
    ],
    verdict: 'High-payoff candidate for 25-year 1-light-day target; requires detailed thermal-structural mass audit.',
  },
  {
    id: 'nep',
    name: 'Nuclear-Electric Propulsion (NEP)',
    maturity: 'Sub-system Development / Non-Flighted at Multi-kWe–MWe Deep-Space Scale',
    cruiseRegime: 'Continuous low-thrust spiral & acceleration; cruise rate highly sensitive to specific mass α (kg/kWe).',
    advantages: [
      'Decouples thrust from inverse-square solar irradiance collapse beyond Mars/Jupiter.',
      'High specific impulse (Isp) enables multi-probe carrier manoeuvres or late trajectory splits.',
    ],
    limitations: [
      'Requires space-qualified fission reactor, large high-temperature radiators, and 10+ year ion thruster wear life.',
      'Reactor radiation shielding adds significant Mothercraft dry mass.',
    ],
    verdict: 'Promising architectural enabler for distributed deployment if reactor specific mass matures.',
  },
  {
    id: 'solar-sail',
    name: 'High-Performance Solar Sail (NASA ACS3 Heritage)',
    maturity: 'Demonstrated at Smallsat Scale (NASA ACS3, IKAROS); Unproven for Heavy Multi-Probe Stacks',
    cruiseRegime: 'High areal-density sensitivity; requires ultra-low sail loading (g/m²) and close perihelion pass.',
    advantages: [
      'Zero propellant mass consumed during heliocentric escape.',
      'Could accelerate lightweight individual probes separately rather than a heavy integrated stack.',
    ],
    limitations: [
      'Propulsive thrust collapses as 1/r² away from the Sun.',
      'Deploying giant ultra-thin membranes carrying 7-spacecraft payloads remains mechanically unproven.',
    ],
    verdict: 'Viable primarily if probes deploy near perihelion or shrink into gram/kilogram-class platforms.',
  },
  {
    id: 'laser-sail',
    name: 'Directed-Energy / Laser-Driven Light Sail',
    maturity: 'Speculative / Early Laboratory Research (TRL 1–2)',
    cruiseRegime: 'Theoretically capable of relativistic fractions for gram-scale wafers; mismatched to >200 kg instrument fleets.',
    advantages: [
      'Eliminates onboard propellant completely.',
    ],
    limitations: [
      'Requires gigawatt-scale phased optical arrays, beam-pointing locks, and extreme sail reflectivity.',
      'Incompatible with conventional multi-kilogram scientific instruments and RTG power packs.',
    ],
    verdict: 'Excluded from near-term SUPER VOYAGER baseline; retained for comparative literature context only.',
  },
  {
    id: 'adv-nuclear',
    name: 'Advanced Nuclear Thermal / Fusion / Radioisotope Concepts',
    maturity: 'Early Research / Unflighted in Deep Space',
    cruiseRegime: 'High theoretical specific impulse and thrust-to-weight combinations.',
    advantages: [
      'Could enable both rapid interstellar escape and late-stage distributed probe dispersion.',
    ],
    limitations: [
      'Lack of flight-qualified hardware, extreme cost, and regulatory launch-safety hurdles.',
    ],
    verdict: 'Not assumed for SV-001A near-term engineering baseline.',
  },
];

export const COMM_DELAY_TABLE = [
  {
    distanceAU: '10 AU (~Saturn Orbit)',
    distanceKm: '1.496 × 10⁹ km',
    oneWayTime: '83 min (1 h 23 m)',
    roundTripTime: '2 h 46 min',
    solarIntensity: '1 / 100 (1.0%)',
    operationalImplication: 'Near-real-time fault response impossible; scripted sequences required.',
  },
  {
    distanceAU: '50 AU (~Kuiper Belt)',
    distanceKm: '7.480 × 10⁹ km',
    oneWayTime: '6 h 55 min',
    roundTripTime: '13 h 50 min',
    solarIntensity: '1 / 2,500 (0.04%)',
    operationalImplication: 'Multi-shift ground command loops; nuclear/RTG power mandatory.',
  },
  {
    distanceAU: '100 AU (Outer Heliosheath Approach)',
    distanceKm: '1.496 × 10¹⁰ km',
    oneWayTime: '13 h 51 min',
    roundTripTime: '27 h 42 min',
    solarIntensity: '1 / 10,000 (0.01%)',
    operationalImplication: 'Over one full Earth day for command-confirmation loop.',
  },
  {
    distanceAU: '173.14 AU (One Light-Day Benchmark)',
    distanceKm: '2.590 × 10¹⁰ km',
    oneWayTime: '24 h 00 min',
    roundTripTime: '48 h 00 min',
    solarIntensity: '1 / 29,977 (~0.0033%)',
    operationalImplication: 'Full 48-hour Earth round-trip latency; autonomous local safety & Mothercraft coordination essential.',
  },
];

export const AUTHORITY_HIERARCHY = [
  {
    level: 'Group 1 · Earth Ground Control (Strategic Authority)',
    latencyRegime: 'Hours to 48-hour round-trip loop at 1 light-day',
    scope: 'Strategic mission objectives, multi-month science campaigns, software patch validation, calibration overrides, and major trajectory correction approvals.',
    constraints: 'Cannot intervene in millisecond/minute spacecraft anomalies or tight formation faults.',
  },
  {
    level: 'Group 2 · Mothercraft Coordinator (Tactical Fleet Authority)',
    latencyRegime: 'Seconds to minutes across local probe constellation (distance-dependent)',
    scope: 'Fleet-wide time synchronization, cross-probe alert routing (e.g., heliopause crossing detection), downlink scheduling, buffer aggregation, and coordinated mode transitions.',
    constraints: 'Operates under deterministic Earth-approved rule tables and safety envelopes; no opaque black-box autonomy.',
  },
  {
    level: 'Group 3 · Individual Scientific Probes P-01..P-06 (Local Autonomous Safety)',
    latencyRegime: 'Milliseconds to seconds onboard',
    scope: 'Fault Detection, Isolation, and Recovery (FDIR), safe-mode entry, power-load shedding as RTGs decay, thermal survival heaters, and bounded sensor protection.',
    constraints: 'Must fail safely and degrade gracefully without jeopardising sibling probes or shared Mothercraft links.',
  },
];

export const DOWNLINK_PRIORITY_QUEUE = [
  {
    priority: 'Priority 1 · Critical Warnings & Survival Alerts',
    contents: 'Bus under-voltage, thermal limit breach, safing transitions, radiation latch-up alerts, Mothercraft relay fault.',
    handling: 'Immediate pre-emptive insertion into lowest-rate robust RF beacon frame.',
  },
  {
    priority: 'Priority 2 · Unusual Physical Events & Health Telemetry',
    contents: 'Candidate termination shock / heliopause boundary crossings, sudden GCR step changes, subsystem state-of-health vectors.',
    handling: 'Triggered by onboard boundary-change heuristics; cross-broadcast between Mothercraft and fleet.',
  },
  {
    priority: 'Priority 3 · Calibration & Cross-Probe Provenance Metadata',
    contents: 'Zero-level roll calibrations, clock drift offsets, spatial separation tags, sensor noise-floor sweeps.',
    handling: 'Required to validate distributed multi-point measurements before publishing scientific correlations.',
  },
  {
    priority: 'Priority 4 · Routine Synoptic Science Products',
    contents: 'Time-averaged plasma moments, magnetic-field vectors, energy-binned particle fluxes, dust impact counts.',
    handling: 'Continuously packetised with Reed-Solomon / LDPC forward error correction.',
  },
  {
    priority: 'Priority 5 · Large Raw Waveforms & High-Cadence Archives',
    contents: 'Raw plasma-wave FFT bursts, full time-of-flight mass spectra, high-cadence ENA sky maps.',
    handling: 'Stored in non-volatile Mothercraft mass memory; streamed opportunistically during high-SNR optical or DSN array passes.',
  },
];

export const SV_DIVISIONS = [
  { code: 'SV-01', name: 'Heliospheric & Interstellar Science Definition', focus: 'Science traceability matrix, boundary observables, VLISM physics.' },
  { code: 'SV-02', name: 'Distributed Multi-Probe Architecture & Topology', focus: 'Mothercraft + 6-probe allocation (SV-001A-Q3B-3) and redundancy.' },
  { code: 'SV-03', name: 'Scientific Payload & Miniaturised Instrumentation', focus: 'Six domain suites, SWAP/CRS/CDA/IBEX heritage, PUI trade-offs.' },
  { code: 'SV-04', name: 'Astrodynamics, Trajectory & Advanced Propulsion', focus: '1 light-day transit math, Jupiter/Oberth/NEP/sail feasibility trades.' },
  { code: 'SV-05', name: 'Radioisotope Power & Ultra-Long-Life Systems', focus: 'Multi-decade RTG degradation budgeting, radiation-hardened avionics.' },
  { code: 'SV-06', name: 'Deep-Space Telecommunications & Optical Relay', focus: 'Hybrid RF + DSOC-heritage optical links, 48-hr delay handling.' },
  { code: 'SV-07', name: 'Verifiable Autonomy & Fault Management', focus: 'Three-level authority split, deterministic FDIR, graceful degradation.' },
  { code: 'SV-08', name: 'Spacecraft Bus, Thermal & Structural Cleanliness', focus: 'MAG boom cleanliness, 2.7 K deep-space thermal balance, shielding.' },
  { code: 'SV-09', name: 'Programme Cost, Infrastructure & Industrial Supply', focus: '₹1,000 crore payload planning boundary, DSN/testbeds, institutional partnerships.' },
  { code: 'SV-10', name: 'Risk Register, Verification & Decision Gates', focus: 'Risk categorisation, U-01..U-10 closure plans, Phase 1–10 milestones.' },
  { code: 'SV-11', name: 'Long-Term Extensions & Comparative Literature', focus: 'Post-baseline lander/rover/sample-return extensions, ethics & transparency.' },
];

export const COST_CATEGORIES: CostCategory[] = [
  {
    id: 'C-01',
    category: '1. Scientific Payload Instrument Development',
    scope: 'Six-domain flight instrument engineering models, detectors, booms, and sensor electronics across P-01..P-06 + Mothercraft remote sensors.',
    status: 'Planning Target Included',
    estimateLabel: 'Within ₹1,000 Cr Payload Target',
    notes: 'Core focus of the SV-001A four-page synopsis payload estimate.',
  },
  {
    id: 'C-02',
    category: '2. Payload Calibration & Environmental Test Facilities',
    scope: 'Ion/plasma beam chambers, dust accelerators, Helmholtz coils, cryogenic thermal-vacuum chambers.',
    status: 'Planning Target Included',
    estimateLabel: 'Within ₹1,000 Cr Payload Target',
    notes: 'Shared between instrument developers and national/partner laboratories.',
  },
  {
    id: 'C-03',
    category: '3. Payload Qualification, Integration & Flight Spares',
    scope: 'Vibration, shock, EMC/EMI cleanliness testing, radiation tolerance qualification, and engineering/flight spares.',
    status: 'Planning Target Included',
    estimateLabel: 'Within ₹1,000 Cr Payload Target',
    notes: 'Essential due to cyclic multi-probe replication across six flight units.',
  },
  {
    id: 'C-04',
    category: '4. Mothercraft Bus Design & Manufacturing',
    scope: 'Primary structure, attitude control, propulsion integration, large HGA/optical terminal, radiation-hardened flight computer.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Pending Bus Sizing',
    notes: 'Excluded from ₹1,000 Cr payload target.',
  },
  {
    id: 'C-05',
    category: '5. Six Probe Spacecraft Buses & Deployment Mechanisms',
    scope: 'Six independent smallsat/microsat buses, separation adapters, propellant tanks, and autonomous FDIR avionics.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Pending Probe Sizing',
    notes: 'Mass/power multiplication across 6 vehicles drives major spacecraft bus cost.',
  },
  {
    id: 'C-06',
    category: '6. Nuclear / Radioisotope Power Supply (RTGs / Pu-238)',
    scope: 'Plutonium-238 or Americium-241 fuel production, thermoelectric converters, nuclear launch safety certification.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Strategic Supply Constraint',
    notes: 'Pu-238 scarcity and nuclear safety approvals dominate outer-heliosphere power feasibility.',
  },
  {
    id: 'C-07',
    category: '7. Propulsion System & Kick Stages',
    scope: 'Upper-stage kick motors, solar Oberth heat shields, or NEP fission/thruster development.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Architecture-Dependent',
    notes: 'Driven heavily by whether 25-yr vs 30–40 yr trajectory is selected.',
  },
  {
    id: 'C-08',
    category: '8. Super-Heavy Launch Vehicle Services',
    scope: 'High-C3 launch vehicle procurement, fairing modifications, nuclear launch range infrastructure.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Pending Stack Mass',
    notes: 'Requires total wet-mass convergence before vehicle class can be locked.',
  },
  {
    id: 'C-09',
    category: '9. Ground Segment & Deep-Space Antenna Infrastructure',
    scope: '70m-class RF array time, optical ground receiver stations, mission operations centre upgrades.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'International Cooperation Likely',
    notes: 'Cross-agency ground tracking arrays (DSN / ESTRACK / IDSN) critical beyond 100 AU.',
  },
  {
    id: 'C-10',
    category: '10. Multi-Decade Mission Operations & Staffing',
    scope: '25 to 40+ years of flight dynamics, spacecraft health engineering, and science planning teams.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Multi-Generational Ops',
    notes: 'Personnel continuity over >25 years is a major institutional budget driver.',
  },
  {
    id: 'C-11',
    category: '11. Software Verification, Autonomy & Simulation Testbeds',
    scope: 'Hardware-in-the-loop flat-sats, deterministic FDIR formal verification, 7-craft constellation simulators.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Pending Autonomy Scope',
    notes: 'Verifiable rule-based fault recovery reduces costly unvalidated AI overhead.',
  },
  {
    id: 'C-12',
    category: '12. Science Data Archive & Calibration Curation',
    scope: 'Multi-decade PDS-compatible archiving, cross-probe provenance pipelines, open science distribution.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Long-Duration Sustainment',
    notes: 'Must survive OS/format obsolescence across multiple decades.',
  },
  {
    id: 'C-13',
    category: '13. Programme Management, Systems Engineering & QA',
    scope: 'Interface control, configuration management, independent review boards, schedule oversight.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Standard Aerospace Overhead',
    notes: 'Scaled by 7-spacecraft fleet integration complexity.',
  },
  {
    id: 'C-14',
    category: '14. Programme Contingency & Technology Risk Reserves',
    scope: 'Financial reserves for TRL maturation shortfalls, launch delays, and subsystem redesigns.',
    status: 'Unresolved — Not Yet Estimated',
    estimateLabel: 'Typically 25–40% for Flagship',
    notes: 'Cannot be meaningfully fixed prior to Phase A/B spacecraft mass and propulsion convergence.',
  },
];

export const FEASIBILITY_MATRIX: FeasibilityRow[] = [
  {
    dimension: '1. Scientific Motivation & Uniqueness',
    rating: 'High Scientific Value',
    keyDriver: 'Multi-point separation resolves spatial vs. temporal ambiguity at the heliopause.',
    primaryBlocker: 'Need quantitative science traceability proving minimum baseline distance (U-01).',
  },
  {
    dimension: '2. Six-Probe Redundancy Topology (SV-001A-Q3B-3)',
    rating: 'Conceptually Mature',
    keyDriver: 'Cyclic double-overlap ring guarantees 3× coverage across all 6 domains.',
    primaryBlocker: 'Physical deployment separation vectors and relative drift rates remain undefined.',
  },
  {
    dimension: '3. Payload Miniaturisation & Mass/Power',
    rating: 'Plausible with Targeted R&D',
    keyDriver: '191.67 kg baseline (+16.5 kg PUI) aligns with modern compact instrument heritage.',
    primaryBlocker: 'Per-unit mass/power budgets still reflect fleet totals rather than detailed CAD allocations.',
  },
  {
    dimension: '4. One-Light-Day (173.14 AU) in ≤25 Years',
    rating: 'Low-to-Moderate Near-Term Feasibility',
    keyDriver: 'Requires ~32.85 km/s (~6.93 AU/yr), ~1.9× Voyager 1 average speed.',
    primaryBlocker: 'Total 7-spacecraft stack mass conflicts sharply with extreme C3 / solar Oberth demands.',
  },
  {
    dimension: '5. Radioisotope / Nuclear Power Continuity',
    rating: 'Critical Strategic Bottleneck',
    keyDriver: 'Solar flux collapses to ~0.0033% at 173 AU; RTGs or fission mandatory.',
    primaryBlocker: 'Global Pu-238 scarcity and multi-unit RTG multiplication across 7 spacecraft.',
  },
  {
    dimension: '6. Multi-Decade Electronics & Component Survival',
    rating: 'Challenging Engineering',
    keyDriver: 'Voyager & New Horizons prove 20–50 yr endurance is achievable with careful derating.',
    primaryBlocker: 'Modern high-density COTS microelectronics suffer cumulative cosmic-ray degradation.',
  },
  {
    dimension: '7. Deep-Space Communications at 1 Light-Day',
    rating: 'Feasible (RF Baseline) / Experimental (Optical)',
    keyDriver: 'RF X/Ka-band works at low bitrates; NASA DSOC validates optical concept closer in.',
    primaryBlocker: 'Optical pointing at 173 AU and inter-probe relay link budgets remain unverified.',
  },
  {
    dimension: '8. Verifiable Autonomous Operations',
    rating: 'Technically Achievable',
    keyDriver: 'Deterministic rule-based 3-tier FDIR manages 48-hr round-trip latency safely.',
    primaryBlocker: 'Fleet-scale fault propagation testing without false-positive safing.',
  },
  {
    dimension: '9. Total Mission Cost & Institutional Scope',
    rating: 'Unresolved / Flagship-Class',
    keyDriver: '₹1,000 Cr covers scientific payloads only; launch, buses, RTGs, and 25+ yr ops are far larger.',
    primaryBlocker: 'Multi-agency international partnership or phased national flagship commitment required.',
  },
  {
    dimension: '10. Ground Tracking & Operational Longevity',
    rating: 'Moderate-to-High Organisational Risk',
    keyDriver: 'Requires multi-decade commitment of 70m arrays and generational engineering teams.',
    primaryBlocker: 'Institutional budget continuity over a 25–40 year mission horizon.',
  },
  {
    dimension: '11. Optional Extensions (Lander / Sample Return)',
    rating: 'Excluded from Baseline',
    keyDriver: 'Planetary landers or sample return violate interstellar escape energy constraints.',
    primaryBlocker: 'Strictly deferred to separate follow-on concepts beyond SV-001A.',
  },
];

export const ENGINEERING_CHALLENGES = [
  {
    rank: '01',
    title: 'Propulsive Escape Energy for a Seven-Spacecraft Stack',
    detail:
      'Accelerating one Mothercraft plus six independent probes to ~32.85 km/s (~6.93 AU/yr) requires extreme launch C3, solar Oberth perihelion passes, or unproven nuclear-electric propulsion.',
  },
  {
    rank: '02',
    title: 'Multi-Unit Radioisotope Power Availability & Mass Penalty',
    detail:
      'Because solar irradiance at 173 AU falls to 1/29,977 of Earth’s value, powering seven vehicles over 25–40 years demands scarce Pu-238 or Am-241 RTGs—or a single Mothercraft power/deployment rethink.',
  },
  {
    rank: '03',
    title: 'Multi-Decade Reliability & Radiation Tolerance',
    detail:
      'Unshielded GCR flux increases outside the heliopause while RTG power decays ~0.8–1.5% per year, threatening detector noise floors, memory bit-flips, and mechanical booms.',
  },
  {
    rank: '04',
    title: 'Ultra-Long-Baseline Link Closure & Optical Pointing',
    detail:
      'Closing high-rate telemetry across 25.9 billion km requires massive ground apertures (70m RF arrays or multi-metre optical telescopes) and sub-arcsecond attitude stability.',
  },
  {
    rank: '05',
    title: 'Probe Separation Geometry & Formation Divergence',
    detail:
      'Initial separation ΔV determines whether probes achieve scientifically useful multi-point baselines (thousands to millions of km) without drifting out of relay range of the Mothercraft.',
  },
];

export const SCIENTIFIC_OBJECTIONS = [
  {
    title: 'Objection 1 · Mass-Split Penalty vs. Single Heavily Instrumented Probe',
    critique:
      'Critics note that dividing 191–208 kg of instruments across six separate probe buses multiplies structural, power, thermal, and communication overhead—mass that could otherwise buy a faster single probe (like the ~860 kg JHUAPL Interstellar Probe).',
    response:
      'SUPER VOYAGER acknowledges this trade directly: only simultaneous spatial gradients (distinguishing local time fluctuations from global heliopause geometry) justify six probes. Resolving minimum useful separation (U-01) and bus-overhead scaling (U-03) will decide whether six probes or fewer sub-probes are optimal.',
  },
  {
    title: 'Objection 2 · Arithmetic Speed Targets vs. Converged Trajectory Physics',
    critique:
      'Dividing 173.14 AU by 25 years gives 32.85 km/s mathematically, but real missions lose early years to inner-solar-system gravity assists and suffer hyperbolic deceleration climbing out of the Sun’s gravity well.',
    response:
      'The proposal explicitly labels 32.85 km/s as an arithmetic average benchmark rather than a validated orbital simulation, introducing 30-year (27.4 km/s) and 40-year (20.5 km/s) scenarios alongside dedicated astrodynamics modelling in Phase 2.',
  },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phaseNumber: 1,
    title: 'Phase 1 · Concept Architecture & Domain Allocation',
    baselineRef: 'SV-001A / SV-001A-Q3B-3 (Current Baseline)',
    objective: 'Establish scientific motivation, 7-spacecraft roles, 6-domain cyclic overlap ring, and honest unresolved register.',
    deliverables: [
      'Comprehensive Research Proposal (28 pp.) & 4-Page Synopsis',
      'Missing Features Inventory & SV-01..SV-11 division map',
      'Preliminary payload budget (191.67 kg / 218.82 W baseline; +PUI trade)',
    ],
    decisionGate: 'Gate 1: Independent technical peer review of SV-001A baseline.',
    statusNote: 'Completed Conceptual Baseline (28 Nov 2026)',
  },
  {
    phaseNumber: 2,
    title: 'Phase 2 · Astrodynamics & Separation Geometry Studies',
    baselineRef: 'Resolves U-01, U-02, U-04 (SV-04)',
    objective: 'Model full planetary flyby trajectories, solar Oberth/NEP trades, and optimal inter-probe separation distances.',
    deliverables: [
      '30-year vs. 40-year vs. 25-year delta-V convergence simulations',
      'Heliopause nose vs. flank vs. tail exit direction trade study',
      'Probe separation ΔV and 25-year drift envelope analysis',
    ],
    decisionGate: 'Gate 2: Select baseline transit duration and propulsion family.',
    statusNote: 'Proposed Next Analytical Step',
  },
  {
    phaseNumber: 3,
    title: 'Phase 3 · Spacecraft Bus Sizing & Power Architecture',
    baselineRef: 'Resolves U-03, U-05 (SV-05, SV-08)',
    objective: 'Convert payload-only figures into closed Mothercraft and probe wet-mass, RTG thermal/electric, and structural budgets.',
    deliverables: [
      'Detailed Mothercraft & probe CAD mass breakdown with 30% system margins',
      'RTG fuel availability & thermal dissipation trade study',
      'Magnetic cleanliness and boom-deployment specifications',
    ],
    decisionGate: 'Gate 3: Mission Concept Review (MCR) & launch vehicle feasibility check.',
    statusNote: 'Pending Phase 2 Astrodynamics Outputs',
  },
  {
    phaseNumber: 4,
    title: 'Phase 4 · Instrument Breadboarding & Miniaturisation',
    baselineRef: 'SV-03 · ₹1,000 Cr Payload Programme Initiated',
    objective: 'Mature low-mass SWAP/CRS/CDA/IBEX-class sensors and shared-electronics isolation blocks to TRL 4–5.',
    deliverables: [
      'Engineering prototypes for all 6 scientific domains + optional PUI module',
      'Radiation-accelerated component ageing & detector noise verification',
      'Cross-domain electromagnetic compatibility (EMC) interference testing',
    ],
    decisionGate: 'Gate 4: System Requirements Review (SRR) & PUI go/no-go decision.',
    statusNote: 'Concept Stage — No Hardware Funded',
  },
  {
    phaseNumber: 5,
    title: 'Phase 5 · Deep-Space RF / Optical Link & Autonomy Testbed',
    baselineRef: 'Resolves U-06, U-07 (SV-06, SV-07)',
    objective: 'Validate Mothercraft–Probe local relay links, hybrid RF/DSOC optical downlinks, and deterministic 3-tier FDIR.',
    deliverables: [
      '48-hour light-time hardware-in-the-loop flat-sat constellation emulator',
      'Formal verification of rule-based fault containment & load shedding',
      'Downlink priority queue and onboard data-compression codecs',
    ],
    decisionGate: 'Gate 5: Preliminary Design Review (PDR).',
    statusNote: 'Concept Stage',
  },
  {
    phaseNumber: 6,
    title: 'Phase 6 · Critical Design & Inter-Agency Ground Coordination',
    baselineRef: 'SV-09 · Institutional Framework',
    objective: 'Lock final flight drawings across all 7 spacecraft and secure long-duration deep-space tracking commitments.',
    deliverables: [
      'Critical Design Review (CDR) complete build-to documentation',
      'International DSN / IDSN / optical ground station scheduling agreements',
      'Nuclear launch safety review and environmental compliance dossier',
    ],
    decisionGate: 'Gate 6: Critical Design Review (CDR) & Flight Manufacturing Release.',
    statusNote: 'Unscheduled Future Phase',
  },
  {
    phaseNumber: 7,
    title: 'Phase 7 · Flight Unit Fabrication & Payload Calibration',
    baselineRef: 'SV-03 · SV-08',
    objective: 'Manufacture and individually calibrate Mothercraft remote sensors plus six flight probes plus flight spares.',
    deliverables: [
      'Beamline, dust-accelerator, and Helmholtz calibration certificates',
      'Mothercraft–Probe mechanical deployment and shock separation tests',
      'Thermal-vacuum soak verification down to outer-heliosphere regimes',
    ],
    decisionGate: 'Gate 7: Pre-Environmental & Acceptance Reviews.',
    statusNote: 'Unscheduled Future Phase',
  },
  {
    phaseNumber: 8,
    title: 'Phase 8 · Full Fleet Integration, Launch & Inner Cruise',
    baselineRef: 'SV-04 · SV-10',
    objective: 'Integrate the stacked fleet onto a heavy-lift launch vehicle, complete nuclear fueling, and execute planetary gravity assists.',
    deliverables: [
      'Launch readiness certification & planetary protection compliance',
      'In-flight checkout of Mothercraft + 6 stowed or deployed probes',
      'Outer-planet flyby and/or solar Oberth escape injection',
    ],
    decisionGate: 'Gate 8: Post-Gravity-Assist Probe Deployment Readiness Review.',
    statusNote: 'Unscheduled Future Phase',
  },
  {
    phaseNumber: 9,
    title: 'Phase 9 · Distributed Probe Deployment & Heliosheath Transit',
    baselineRef: 'SV-02 · SV-01',
    objective: 'Release probes into calibrated spatial baselines and traverse termination shock (~85–95 AU) and heliosheath.',
    deliverables: [
      'Baseline inter-probe calibration rolls & timing synchronization',
      'Multi-point termination shock & heliosheath turbulence datasets',
      'Long-term RTG power stepping & subsystem hibernation scheduling',
    ],
    decisionGate: 'Gate 9: Heliopause Crossing Campaign Readiness.',
    statusNote: 'Unscheduled Future Phase',
  },
  {
    phaseNumber: 10,
    title: 'Phase 10 · Heliopause Crossing & One-Light-Day VLISM Operations',
    baselineRef: '120 AU → 173.14 AU (One Light-Day Benchmark)',
    objective: 'Perform coordinated multi-probe heliopause crossings and sustained Very Local Interstellar Medium synoptic science.',
    deliverables: [
      'Simultaneous 3-probe measurements of every primary physical domain across boundary layers',
      'Unmodulated GCR, interstellar dust, neutral gas, and plasma-wave datasets',
      'Public long-term archive curated for multi-generational heliophysics',
    ],
    decisionGate: 'Extended Mission Review beyond 173.14 AU (~1 light-day).',
    statusNote: 'Unscheduled Future Phase — No Calendar Dates Fabricated',
  },
];

export const RISK_REGISTER: RiskItem[] = [
  {
    id: 'R-01',
    category: '1. Propulsion & Trajectory Risk',
    title: 'Insufficient Escape ΔV for 25-Year One-Light-Day Target',
    description: 'Seven-spacecraft total mass may exceed capability of near-term chemical + Jupiter gravity-assist stacks to reach ~32.85 km/s.',
    consequences: 'Transit stretches to 35–50 years, eroding institutional continuity and RTG power margins.',
    mitigation: 'Evaluate 30-yr and 40-yr scenarios; assess solar Oberth kick stages or reduce bus mass via minimal Mothercraft–probe integration.',
    assessmentStatus: 'Preliminary Qualitative Assessment · High Priority Open Trade',
  },
  {
    id: 'R-02',
    category: '2. Power & Thermal Survival Risk',
    title: 'Multi-Decade Radioisotope Fuel Scarcity & Thermal Decay',
    description: 'Pu-238 production limits may prevent equipping all seven spacecraft with independent multi-decade RTGs.',
    consequences: 'Inability to sustain instruments and survival heaters simultaneously beyond 100 AU.',
    mitigation: 'Examine Am-241 alternatives, aggressive instrument duty-cycling, or Mothercraft-tethered/delayed-activation architectures.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Critical Feasibility Driver',
  },
  {
    id: 'R-03',
    category: '3. Radiation & Reliability Risk',
    title: 'Cumulative Unshielded GCR Displacement & Single-Event Upsets',
    description: 'Exiting the heliospheric magnetic shield exposes electronics and solid-state detectors to elevated low-energy cosmic rays.',
    consequences: 'Bit-flips, latch-ups, degraded detector SNR, or permanent electronics loss.',
    mitigation: 'Rad-hard SOI/SiC electronics, triple-modular redundancy, watchdog resets, and 3-probe domain overlap.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Quantitative Dose Pending',
  },
  {
    id: 'R-04',
    category: '4. Communications & Pointing Risk',
    title: 'Deep-Space Link Loss or Optical Acquisition Failure at >173 AU',
    description: 'Free-space path loss scales with 1/r²; optical laser beams require sub-arcsecond pointing that small platforms may struggle to hold.',
    consequences: 'Science telemetry stranded onboard or reduced to emergency carrier-only beacons.',
    mitigation: 'Mandatory dual-mode Hybrid architecture: high-rate experimental optical downlink backed by fault-tolerant RF X/Ka-band baseline.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Link Budget Pending (U-06)',
  },
  {
    id: 'R-05',
    category: '5. Separation & Fleet Geometry Risk',
    title: 'Sub-Optimal Probe Baseline Divergence Over Decades',
    description: 'Tiny release ΔV errors accumulate over 25 years, causing probes either to remain too close or drift beyond relay reach.',
    consequences: 'Loss of distributed multi-point correlation or broken Mothercraft–Probe local RF links.',
    mitigation: 'Controlled cold-gas/micro-propulsion trim manoeuvres and direct-to-Earth emergency beacon fallback.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Astrodynamics Pending (U-01)',
  },
  {
    id: 'R-06',
    category: '6. Scientific Payload & Calibration Risk',
    title: 'Electromagnetic Interference & Cross-Probe Calibration Drift',
    description: 'Shared electronics and spacecraft stray fields can corrupt sub-nanotesla MAG or microvolt PW measurements.',
    consequences: 'False disagreements across P-01..P-06 misread as spatial interstellar gradients.',
    mitigation: 'Rigid booms, strict magnetic/EMC cleanliness, periodic calibration rolls, and overlapping domain cross-checks.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Design Rule',
  },
  {
    id: 'R-07',
    category: '7. Autonomy & Software Risk',
    title: 'Autonomous FDIR False-Positive Safing During 48-Hr Latency',
    description: 'Overly sensitive onboard fault rules could lock a probe into indefinite safe mode during critical heliopause transit.',
    consequences: 'Missed singular boundary crossing measurements.',
    mitigation: 'Deterministic, formally verifiable state-machine thresholds with bounded autonomous recovery timers.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Simulation Needed',
  },
  {
    id: 'R-08',
    category: '8. Programme Cost & Schedule Risk',
    title: 'Multi-Craft Cost Escalation Beyond Payload Planning Boundary',
    description: 'Repeating seven buses, RTGs, and launch integration exceeds single-flagship budgets if economies of scale fail.',
    consequences: 'Cancellation prior to Phase C/D or scope cut from 6 probes to 1–2.',
    mitigation: 'Modular identical probe bus architecture, ₹1,000 Cr ring-fenced payload target, and international cost-sharing.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Total Cost Unestimated',
  },
  {
    id: 'R-09',
    category: '9. Ground Infrastructure & Generational Continuity Risk',
    title: 'Multi-Decade Attrition of Engineering Knowledge & DSN Capacity',
    description: 'A 25–40 year mission outlives typical hardware platforms, data formats, and individual engineering careers.',
    consequences: 'Inability to decode legacy telemetry or compete for oversubscribed 70m tracking slots.',
    mitigation: 'Open-standard documentation, hardware testbeds archived for mission life, and institutional succession planning.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Organisational Risk',
  },
  {
    id: 'R-10',
    category: '10. Scope Creep & Extension Distraction Risk',
    title: 'Premature Inclusion of Landers, Sample Return, or Relativistic Probes',
    description: 'Adding planetary surface landers, sample-return capsules, or Proxima Centauri objectives destabilises mass and TRL.',
    consequences: 'Loss of scientific credibility and impossible propulsion requirements.',
    mitigation: 'Strict baseline firewall: keep SV-001A focused on VLISM fields/particles; defer extensions to post-baseline studies.',
    assessmentStatus: 'Preliminary Qualitative Assessment · Enforced in SV-001A',
  },
];

export const UNRESOLVED_QUESTIONS: UnresolvedQuestion[] = [
  { code: 'U-01', topic: 'Formation Geometry', question: 'What exact inter-probe separation distances (km to AU) are optimal for resolving heliopause vs. VLISM scales?', blockingImpact: 'Blocks deployment ΔV & probe relay sizing.' },
  { code: 'U-02', topic: 'Deployment Timing', question: 'Should probes separate shortly after escape, near 5–10 AU, or approaching the termination shock (~80 AU)?', blockingImpact: 'Changes Mothercraft fuel & survival design.' },
  { code: 'U-03', topic: 'Bus Mass & Power', question: 'What is the full wet mass, RTG wattage, and radiation-shielding penalty per probe bus beyond the 191.67 kg payload?', blockingImpact: 'Blocks launch vehicle & propulsion convergence.' },
  { code: 'U-04', topic: 'Propulsion Convergence', question: 'Can a 7-spacecraft stack realistically reach 173.14 AU in 25 years, or is 30–40 years the physical ceiling?', blockingImpact: 'Determines mission lifetime & RTG half-life budget.' },
  { code: 'U-05', topic: 'Radioisotope Supply', question: 'Which nuclear isotope (Pu-238 vs. Am-241) and converter efficiency can realistically power 7 platforms?', blockingImpact: 'Critical political & supply-chain go/no-go.' },
  { code: 'U-06', topic: 'Deep-Space Link Budget', question: 'What RF and optical bitrates close across 25.9 billion km given realistic probe/Mothercraft transmitter power?', blockingImpact: 'Determines onboard storage & science cadence.' },
  { code: 'U-07', topic: 'Probe-to-Probe Relay', question: 'Do probes link exclusively through the Mothercraft, via mesh hop, or include direct-to-Earth emergency RF?', blockingImpact: 'Governs antenna mass & single-point failure tolerance.' },
  { code: 'U-08', topic: 'PUI Trade Decision', question: 'Does adding Pickup-Ion sensors on P-01..P-03 (+16.50 kg / +12.00 W) justify the resulting bus mass ripple?', blockingImpact: 'Finalises SV-001A-Q3B-3 payload manifest.' },
  { code: 'U-09', topic: 'Target Heliopause Direction', question: 'Should SUPER VOYAGER fly toward the heliospheric nose, flank, or tail—or split probe directions?', blockingImpact: 'Governs gravity-assist launch geometry & ENA science.' },
  { code: 'U-10', topic: 'Total Programme Cost', question: 'What is the end-to-end life-cycle cost once buses, launch, RTGs, and 25+ years of operations are priced?', blockingImpact: 'Required for institutional flagship sponsorship.' },
];

export const RESEARCH_DOCUMENTS: ResearchDocumentEntry[] = [
  {
    id: 'doc-comprehensive',
    category: 'Mission Documents',
    docCode: 'SV-001A / Q3B-3',
    title: 'SUPER VOYAGER Comprehensive Research Proposal',
    date: '28 November 2026',
    pageCount: '28 pages (~14,317 words)',
    summary:
      'Master research proposal defining the scientific motivation, one-light-day benchmark, 7-spacecraft architecture, six-domain cyclic overlap ring, payload-only mass/power budgets, propulsion options, risk register, and U-01..U-10 open questions.',
    pdfPath: '/assets/aistudio/Super_Voyager_Comprehensive_Research_Proposal_1b716114.pdf',
    fileName: 'Super_Voyager_Comprehensive_Research_Proposal.pdf',
  },
  {
    id: 'doc-synopsis',
    category: 'Programme Documents',
    docCode: 'SV-001A-SYN',
    title: 'SUPER VOYAGER SV-001A Four-Page Synopsis (ISRO Student Research Channel)',
    date: '28 November 2026',
    pageCount: '4 pages (Tables 1–8)',
    summary:
      'Concise institutional synopsis presenting the ₹1,000 crore Scientific Payload Programme planning target, probe-domain allocation matrix, 191.67 kg / 218.82 W baseline, and PUI trade summary.',
    pdfPath: '/assets/aistudio/Super_Voyager_SV-001A_Four-Page_Synopsis_5dd37439.pdf',
    fileName: 'Super_Voyager_SV-001A_Four-Page_Synopsis.pdf',
  },
  {
    id: 'doc-concept-report',
    category: 'Engineering Documents',
    docCode: 'SV-001A-CR',
    title: 'SUPER VOYAGER Detailed Concept Report',
    date: '21 November 2026',
    pageCount: '68 pages',
    summary:
      'Extended engineering and conceptual exploration document detailing subsystem trades, multi-domain instrumentation concepts, deep-space communication considerations, and long-duration operations.',
    pdfPath: '/assets/aistudio/Super_Voyager_a8f4bc33.pdf',
    fileName: 'Super_Voyager.pdf',
  },
  {
    id: 'doc-inventory',
    category: 'Engineering Documents',
    docCode: 'SV-001A-MFI',
    title: 'Missing Features Inventory & SV-01..SV-11 Research Divisions',
    date: 'November 2026',
    pageCount: '10 pages',
    summary:
      'Structured gap audit isolating 28 missing engineering features, establishing the SV-01 through SV-11 research divisions, and separating speculative optional extensions (lander, rover, sample return) from the core baseline.',
    pdfPath: '/assets/aistudio/255_b5d67162.pdf',
    fileName: '255.pdf',
  },
  {
    id: 'doc-consolidated',
    category: 'Mission Documents',
    docCode: 'SV-001A-CON',
    title: 'SUPER VOYAGER Consolidated Concept Report & Inventory Compendium',
    date: 'November 2026',
    pageCount: '78 pages',
    summary:
      'Complete combined technical compendium merging the 68-page Concept Report with the 10-page Missing Features Inventory for unified archival reference.',
    pdfPath: '/assets/aistudio/Super_Voyager__1__8bd0b807.pdf',
    fileName: 'Super_Voyager_(1).pdf',
  },
  {
    id: 'doc-slides',
    category: 'Programme Documents',
    docCode: 'SV-001A-DECK',
    title: 'SUPER VOYAGER: Modular Interstellar Exploration Architecture Presentation',
    date: 'November 2026',
    pageCount: '20 slides',
    summary:
      'Executive visual presentation deck summarising the modular interstellar probe topology, cyclic domain overlap, one-light-day cruise benchmarks, and programme status.',
    pdfPath: '/assets/aistudio/Super_Voyager-_Modular_Interstellar_Exploration_Architecture_c5763944.pdf',
    fileName: 'Super_Voyager-_Modular_Interstellar_Exploration_Architecture.pdf',
  },
];

export const VERIFIED_REFERENCES: ReferenceEntry[] = [
  {
    id: 'ref-voyager-ld',
    citationKey: 'NASA / JPL (2026)',
    title: 'Voyager 1 One-Light-Day Distance Confirmation (18 November 2026)',
    source: 'NASA Jet Propulsion Laboratory / Voyager Mission Status',
    year: '2026',
    relevance: 'Anchors the 25.902 × 10⁹ km (173.14 AU) benchmark and Voyager 1 ~17.0 km/s historical reference.',
  },
  {
    id: 'ref-jhuapl',
    citationKey: 'McNutt et al. / JHUAPL (2021–2023)',
    title: 'Interstellar Probe Concept Study Report (~860 kg spacecraft, ~87 kg payload, 50-year design life)',
    source: 'Johns Hopkins Applied Physics Laboratory / NASA Heliophysics Decadal Input',
    year: '2021–2023',
    relevance: 'Primary architectural comparator for outer-heliosphere RTG sizing, Jupiter/Oberth propulsion, and 10-instrument suites.',
  },
  {
    id: 'ref-swap',
    citationKey: 'McComas et al. (2008)',
    title: 'The Solar Wind Around Pluto (SWAP) Instrument Aboard New Horizons',
    source: 'Space Science Reviews, 140, 261–313',
    year: '2008',
    relevance: 'Miniaturised electrostatic analyser heritage cited for SUPER VOYAGER Thermal Plasma instrumentation.',
  },
  {
    id: 'ref-dsoc',
    citationKey: 'Biswas et al. / NASA JPL (2023–2024)',
    title: 'Deep Space Optical Communications (DSOC) Technology Demonstration on Psyche',
    source: 'NASA JPL / IEEE Aerospace Conference Proceedings',
    year: '2024',
    relevance: 'Validates interplanetary optical downlink heritage while establishing that ≥173 AU laser closure remains undemonstrated.',
  },
  {
    id: 'ref-acs3',
    citationKey: 'NASA Langley / Ames (2024)',
    title: 'Advanced Composite Solar Sail System (ACS3) Orbital Demonstration',
    source: 'NASA Small Spacecraft Technology Program',
    year: '2024',
    relevance: 'Modern deployable composite boom and sail deployment reference cited in propulsion trade studies.',
  },
  {
    id: 'ref-baas',
    citationKey: 'Brandt et al. (2023)',
    title: 'Science Objectives for an Interstellar Probe Entering the Very Local Interstellar Medium',
    source: 'Bulletin of the American Astronomical Society (BAAS) / Heliophysics White Papers',
    year: '2023',
    relevance: 'Defines key boundary-layer observables across termination shock, heliosheath, heliopause, and VLISM.',
  },
  {
    id: 'ref-ssrl',
    citationKey: 'Srihari, M.S. / SSRL (2026)',
    title: 'SUPER VOYAGER SV-001A / SV-001A-Q3B-3 Independent Research Documentation',
    source: 'Srihari Research Laboratory (SSRL)',
    year: '2026',
    relevance: 'Primary source corpus consolidated across this mission portal.',
  },
];
