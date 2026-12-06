import type { PageId, PhenomenonModuleId } from '../types/mission';

export interface PhenomenonModuleSpec {
  id: PhenomenonModuleId;
  code: string;
  title: string;
  shortTitle: string;
  probes: string[];
  accentHex: string;
  renderType: '2d-canvas' | '3d-threejs';
  equationLabel: string;
  equationFormula: string;
  establishedScience: string;
  simplifiedAssumptions: string;
  illustrativeVisuals: string;
  technicalExplanation: string;
  beginnerExplanation: string;
  missionRoleSummary: string;
  relatedPage: PageId;
  relatedPageLabel: string;
  archiveRef: string;
}

export const PHENOMENA_MODULES: PhenomenonModuleSpec[] = [
  {
    id: 'TP',
    code: 'MODULE A · TP',
    title: 'Interstellar & Heliospheric Plasma',
    shortTitle: 'Interstellar Plasma',
    probes: ['P-01', 'P-05', 'P-06'],
    accentHex: '#55C8F2',
    renderType: '2d-canvas',
    equationLabel: 'Thermal Speed, Debye Shielding & Plasma Frequency',
    equationFormula: 'v_th = √(2 k_B T / m_p)  ·  λ_D = √(ε_0 k_B T / (n e²))  ·  f_pe ≈ 8.98 √n_e kHz',
    establishedScience:
      'In quasi-neutral ionised plasma, bulk thermal velocity scales as √T while collective electrostatic screening (Debye length λ_D) scales as √(T/n). Outside the heliopause, Voyager measurements indicate cold dense VLISM proton/electron densities around ~0.05–0.15 cm⁻³.',
    simplifiedAssumptions:
      'Assumes an ideal isotropic proton-electron hydrogen plasma without pickup-ion non-Maxwellian tails or neutral charge-exchange drag.',
    illustrativeVisuals:
      'Particle dot size and visual velocities are scaled smoothly for screen readability; actual Debye lengths in interstellar space span tens to hundreds of metres.',
    technicalExplanation:
      'Across the termination shock (~84–94 AU) and heliopause (~119–122 AU), supersonic solar wind decelerates, compresses, and heats before transitioning into cooler, denser interstellar plasma. Electrostatic analysers (New Horizons SWAP heritage) separate ions by energy-per-charge (E/q) to resolve flow deflection and temperature jumps.',
    beginnerExplanation:
      'Space between stars is not completely empty—it is filled with a very thin gas of electrically charged protons and electrons called plasma. Adjusting density packs more particles into space, while raising temperature makes them jiggle and zip around much faster.',
    missionRoleSummary:
      'Measured by Thermal Plasma (TP) instruments on probes P-01, P-05, and P-06 so overlapping pairs cross-calibrate low-density outer heliosheath signals.',
    relatedPage: 'payload',
    relatedPageLabel: 'Scientific Payload (TP)',
    archiveRef: 'SV-001A-Q3B-3 · Section 6.1 (DOM-01)',
  },
  {
    id: 'MAG',
    code: 'MODULE B · MAG',
    title: 'Three-Dimensional Magnetic Fields',
    shortTitle: 'Magnetic Fields',
    probes: ['P-01', 'P-02', 'P-06'],
    accentHex: '#FF9933',
    renderType: '3d-threejs',
    equationLabel: 'Lorentz Gyration & Magnetic Pressure',
    equationFormula: 'F = q(v × B)  ·  r_L = m v_⊥ / (|q| B)  ·  f_ci = qB / (2π m_p)  ·  P_B = B² / (2 μ_0)',
    establishedScience:
      'A charged particle moving perpendicular to a magnetic field B experiences a Lorentz force perpendicular to both v and B, forcing circular gyration around field lines combined with parallel drift (helical trajectory) at cyclotron frequency f_ci.',
    simplifiedAssumptions:
      'Uniform static magnetic field vector B in the local probe frame; omits time-varying Alfvénic wave scattering and cross-field gradient/curvature drifts.',
    illustrativeVisuals:
      '3D field tubes illustrate orientation and relative field-line density; helical gyroradii are visually compressed relative to macroscopic space scales so orbital motion is clear.',
    technicalExplanation:
      'Interstellar magnetic fields drape over the heliosphere like water flowing around a ship’s bow, typically registering ~0.1–0.5 nT. Dual boom-mounted fluxgate magnetometers on probes P-01, P-02, and P-06 subtract internal spacecraft stray fields and enable three-point triangulation of magnetic draping and turbulence.',
    beginnerExplanation:
      'Magnetic fields act like invisible cosmic guide rails. Neutral atoms fly straight through them, but charged particles get nudged sideways into corkscrew spirals around the magnetic lines—stronger fields wrap them into tighter spirals!',
    missionRoleSummary:
      'Measured by dual-boom Fluxgate Magnetometers on P-01, P-02, and P-06 (Voyager Dual MAG heritage) with strict spacecraft magnetic cleanliness.',
    relatedPage: 'payload',
    relatedPageLabel: 'Scientific Payload (MAG)',
    archiveRef: 'SV-001A-Q3B-3 · Section 6.2 (DOM-02)',
  },
  {
    id: 'EPCR',
    code: 'MODULE C · EP/CR',
    title: 'Energetic Particles & Cosmic Rays',
    shortTitle: 'Cosmic Rays',
    probes: ['P-01', 'P-02', 'P-03'],
    accentHex: '#E06C75',
    renderType: '2d-canvas',
    equationLabel: 'Relativistic Kinetic Energy & Magnetic Rigidity',
    equationFormula: 'γ = 1 + E_k / (m_0 c²)  ·  β = √(1 − 1/γ²)  ·  R = p c / (Z e)  [GV]',
    establishedScience:
      'Magnetic rigidity R measures how strongly a charged nucleus resists deflection by magnetic fields. Lower-energy Galactic Cosmic Rays (MeV to a few GeV) are strongly scattered and excluded by the heliospheric magnetic barrier, whereas higher-rigidity particles penetrate deeper toward Earth.',
    simplifiedAssumptions:
      'Conceptual 2D boundary scattering model illustrating rigidity-dependent barrier deflection across an idealised heliopause shear layer.',
    illustrativeVisuals:
      'Particle stream density and angular scatter visualise modulation suppression conceptually rather than solving full Parker Fokker-Planck transport equations.',
    technicalExplanation:
      'Voyager 1 and 2 observed a sudden drop in heliospheric anomalous cosmic rays alongside an immediate surge in low-energy Galactic Cosmic Rays (GCRs) at the heliopause. Silicon ΔE–E solid-state coincidence telescopes on P-01, P-02, and P-03 resolve elemental Z composition (H–Fe) and pitch-angle anisotropy.',
    beginnerExplanation:
      'Cosmic rays are ultra-fast atomic nuclei accelerated by distant supernovas. Our Sun’s magnetic bubble blocks most of the gentler cosmic rays from reaching Earth—by flying outside the bubble, SUPER VOYAGER probes would read the raw unshielded galaxy spectrum.',
    missionRoleSummary:
      'Investigated by Energetic Particle / Cosmic Ray (EP/CR) silicon telescopes on P-01, P-02, and P-03 (+ optional Pickup-Ion trade).',
    relatedPage: 'motivation',
    relatedPageLabel: 'Scientific Motivation',
    archiveRef: 'SV-001A-Q3B-3 · Section 6.3 (DOM-03)',
  },
  {
    id: 'DUST',
    code: 'MODULE D · DUST',
    title: 'Interstellar Dust Grains',
    shortTitle: 'Interstellar Dust',
    probes: ['P-02', 'P-03', 'P-04'],
    accentHex: '#D9A74A',
    renderType: '2d-canvas',
    equationLabel: 'Grain Mass & Hypervelocity Impact Energy',
    equationFormula: 'm = (4/3) π ρ a³  ·  E_k = ½ m v²  ·  q/m ∝ a⁻² (magnetic filtering)',
    establishedScience:
      'Because surface electrostatic charge scales roughly with radius a while mass scales as a³, sub-micron grains (<0.1 μm) carry high charge-to-mass ratios and are deflected by heliospheric magnetic fields, whereas larger micron-scale interstellar grains traverse the outer solar system.',
    simplifiedAssumptions:
      'Spherical astronomical silicate analogue density ρ ≈ 2.5 g/cm³ and uniform surface potential; neglects irregular porous grain drag.',
    illustrativeVisuals:
      'Grain radii and impact-ionisation flash rings are visually magnified relative to the detector collector surface.',
    technicalExplanation:
      'Hypervelocity dust impacts onto an impact-ionisation target plate vaporise tiny fractions of the grain, producing ion plumes sorted by Time-of-Flight (Cassini CDA heritage) to determine grain mass, speed, and elemental chemistry across P-02, P-03, and P-04.',
    beginnerExplanation:
      'Floating among interstellar gas are microscopic specks of ancient stardust. Very tiny charged specks get pushed away by the Sun’s magnetic shield, while heavier dust grains punch straight through and slam into special collector plates.',
    missionRoleSummary:
      'Distributed across P-02, P-03, and P-04 to triple effective statistical collection area against extremely sparse outer-heliosphere dust fluxes.',
    relatedPage: 'payload',
    relatedPageLabel: 'Scientific Payload (DUST)',
    archiveRef: 'SV-001A-Q3B-3 · Section 6.4 (DOM-04)',
  },
  {
    id: 'NA',
    code: 'MODULE E · NA',
    title: 'Neutral Atoms & ENA Imaging',
    shortTitle: 'Neutral Atoms',
    probes: ['P-03', 'P-04', 'P-05'],
    accentHex: '#73D99F',
    renderType: '2d-canvas',
    equationLabel: 'Ballistic Neutral Transport & Charge Exchange',
    equationFormula: 'F_Lorentz(q=0) = 0  ·  H⁺_fast + H⁰_cold → H⁰_ENA + H⁺_slow',
    establishedScience:
      'Electrically neutral atoms (q = 0) experience zero Lorentz force from interplanetary magnetic fields and therefore travel along nearly straight ballistic trajectories from their charge-exchange origin directly into detector apertures.',
    simplifiedAssumptions:
      'Ballistic straight-line path ignoring minor solar radiation-pressure/gravity focusing inside <5 AU (negligible at >100 AU baselines).',
    illustrativeVisuals:
      'Neutral atoms (emerald straight tracks) pass cleanly past magnetic barrier arcs that deflect ambient charged ions (amber curved tracks) outside the electrostatic collimator.',
    technicalExplanation:
      'By combining electrostatic ion-deflection plates (rejecting charged particles and UV Lyman-alpha photons by >10⁶) with ultra-thin carbon conversion foils (IBEX / IMAP heritage), Neutral Atom (NA) sensors on P-03..P-05 resolve VLISM neutral H/He/O inflow alongside Energetic Neutral Atoms.',
    beginnerExplanation:
      'Unlike charged protons that get bent in circles by magnetic fields, neutral atoms carry no electric charge—so they fly like straight arrows across billions of kilometres, carrying an undistorted snapshot of distant interstellar clouds.',
    missionRoleSummary:
      'Hosted on P-03, P-04, and P-05 in coordination with Mothercraft MC-00 wide-field UV & all-sky ENA remote sensing.',
    relatedPage: 'architecture',
    relatedPageLabel: 'Mission Architecture',
    archiveRef: 'SV-001A-Q3B-3 · Section 6.5 (DOM-05)',
  },
  {
    id: 'PW',
    code: 'MODULE F · PW',
    title: 'Plasma Waves & Cutoff Diagnostics',
    shortTitle: 'Plasma Waves',
    probes: ['P-04', 'P-05', 'P-06'],
    accentHex: '#A78BFA',
    renderType: '2d-canvas',
    equationLabel: 'Cold Plasma Dispersion & Electron Plasma Frequency',
    equationFormula: 'f_pe = (1 / 2π) √(n_e e² / (ε_0 m_e)) ≈ 8.98 √n_e kHz  ·  ω² = ω_pe² + c²k²',
    establishedScience:
      'Electromagnetic/Langmuir waves can only propagate freely above the local electron plasma frequency f_pe. Measuring the spectral cutoff or shock-excited Langmuir oscillations yields total electron density n_e directly and independently of particle energy-analyser calibration.',
    simplifiedAssumptions:
      'Unmagnetised cold-plasma dispersion limit (ω_ce ≪ ω_pe for typical outer heliosheath kHz radio/plasma emissions); neglects warm kinetic Landau damping.',
    illustrativeVisuals:
      'Oscillating E-field waveform illustrates wave propagation when f ≥ f_pe and exponential evanescent attenuation when f < f_pe.',
    technicalExplanation:
      'Electron plasma wave oscillations measured by Voyager PWS provided the definitive confirmation of the 2012 and 2018 heliopause crossings even after Voyager 1’s plasma cup had failed. Dipole wire antennas and search-coil magnetometers on P-04, P-05, and P-06 cross-check Thermal Plasma sensors.',
    beginnerExplanation:
      'Space plasma rings like a bell when solar shockwaves pass through it. Listening to the lowest radio pitch that can travel through that region lets scientists calculate exactly how dense the surrounding plasma is—even if a particle sensor fails.',
    missionRoleSummary:
      'Carried by P-04, P-05, and P-06; overlaps Thermal Plasma (TP) on P-05 and P-06 for independent electron-density redundancy.',
    relatedPage: 'communications',
    relatedPageLabel: 'Communications & Data',
    archiveRef: 'SV-001A-Q3B-3 · Section 6.6 (DOM-06)',
  },
];
