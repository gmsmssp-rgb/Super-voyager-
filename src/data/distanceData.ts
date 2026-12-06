// Verified physical & astronomical constants (IAU 2012 / CODATA / NASA JPL)
export const ASTRONOMICAL_CONSTANTS = {
  speedOfLightKmS: 299792.458, // Exact SI definition (km/s)
  auInKm: 149597870.7, // Exact IAU 2012 Resolution B2 (km)
  secondsPerMinute: 60,
  secondsPerHour: 3600,
  secondsPerDay: 86400,
  secondsPerJulianYear: 31557600, // 365.25 * 86400 s
  kmPerMile: 1.609344,
};

export const ONE_LIGHT_SECOND_KM = ASTRONOMICAL_CONSTANTS.speedOfLightKmS;
export const ONE_LIGHT_MINUTE_KM = ASTRONOMICAL_CONSTANTS.speedOfLightKmS * 60;
export const ONE_LIGHT_HOUR_KM = ASTRONOMICAL_CONSTANTS.speedOfLightKmS * 3600;
export const ONE_LIGHT_DAY_KM = ASTRONOMICAL_CONSTANTS.speedOfLightKmS * 86400; // 25,902,068,371.2 km
export const ONE_LIGHT_DAY_AU = ONE_LIGHT_DAY_KM / ASTRONOMICAL_CONSTANTS.auInKm; // ~173.1446 AU
export const ONE_LIGHT_YEAR_KM =
  ASTRONOMICAL_CONSTANTS.speedOfLightKmS * ASTRONOMICAL_CONSTANTS.secondsPerJulianYear;
export const ONE_LIGHT_YEAR_AU = ONE_LIGHT_YEAR_KM / ASTRONOMICAL_CONSTANTS.auInKm; // ~63,241.077 AU

export type DistanceCategory =
  | 'planetary'
  | 'outer-system'
  | 'heliosphere'
  | 'interstellar';

export interface AstronomicalMilestone {
  id: string;
  name: string;
  category: DistanceCategory;
  distanceAu: number;
  distanceDisplay: string;
  lightTimeLabel: string;
  statusTag: 'Verified Astronomical Constant' | 'Historical Spacecraft Milestone' | 'Proposed SUPER VOYAGER Benchmark' | 'Deferred Outside Baseline';
  summary: string;
  sourceCitation: string;
}

export const ASTRONOMICAL_MILESTONES: AstronomicalMilestone[] = [
  {
    id: 'earth-surface',
    name: 'Earth (Reference Origin)',
    category: 'planetary',
    distanceAu: 0.0000426, // ~1 Earth radius (6,371 km) as logarithmic origin marker
    distanceDisplay: '0 km baseline (R⊕ ≈ 6,371 km)',
    lightTimeLabel: '~0.021 s across Earth radius',
    statusTag: 'Verified Astronomical Constant',
    summary: 'Deep Space Network (DSN) / Earth Ground Control reference origin (Group 1 mission authority).',
    sourceCitation: 'IAU / NASA Planetary Fact Sheet',
  },
  {
    id: 'moon',
    name: 'Earth–Moon Mean Distance',
    category: 'planetary',
    distanceAu: 384400 / ASTRONOMICAL_CONSTANTS.auInKm,
    distanceDisplay: '384,400 km (0.00257 AU)',
    lightTimeLabel: '1.282 light-seconds',
    statusTag: 'Verified Astronomical Constant',
    summary: 'Mean lunar orbital semi-major axis—roughly 1.3 seconds away at the vacuum speed of light.',
    sourceCitation: 'NASA Lunar Fact Sheet',
  },
  {
    id: 'sun-radius',
    name: 'Sun (Photosphere Radius Ref.)',
    category: 'planetary',
    distanceAu: 696340 / ASTRONOMICAL_CONSTANTS.auInKm,
    distanceDisplay: '696,340 km radius (0.00465 AU)',
    lightTimeLabel: '2.323 s solar radius',
    statusTag: 'Verified Astronomical Constant',
    summary: 'Nominal solar photospheric radius; 1 AU is measured from the Sun’s centre to Earth.',
    sourceCitation: 'IAU 2015 Resolution B3',
  },
  {
    id: 'earth-sun-1au',
    name: 'Earth–Sun Distance (1 AU)',
    category: 'planetary',
    distanceAu: 1.0,
    distanceDisplay: '149,597,870.7 km (1.000 AU)',
    lightTimeLabel: '499.005 s (8 min 19 s)',
    statusTag: 'Verified Astronomical Constant',
    summary: 'Exact IAU Astronomical Unit used as the yardstick for solar-system and outer-heliosphere distances.',
    sourceCitation: 'IAU 2012 Resolution B2',
  },
  {
    id: 'light-hour',
    name: 'One Light-Hour',
    category: 'outer-system',
    distanceAu: ONE_LIGHT_HOUR_KM / ASTRONOMICAL_CONSTANTS.auInKm,
    distanceDisplay: '1.079 billion km (7.214 AU)',
    lightTimeLabel: '1.000 light-hour (60 min)',
    statusTag: 'Verified Astronomical Constant',
    summary: 'Lies between Jupiter (5.20 AU) and Saturn (9.58 AU); solar irradiance drops below 2% of 1 AU levels.',
    sourceCitation: 'Exact SI c × 3,600 s',
  },
  {
    id: 'outer-planets',
    name: 'Neptune Orbit (Outer Planets Limit)',
    category: 'outer-system',
    distanceAu: 30.05,
    distanceDisplay: '4.495 billion km (30.05 AU)',
    lightTimeLabel: '4.165 hours one-way',
    statusTag: 'Verified Astronomical Constant',
    summary: 'Outermost major planet (Jupiter 5.20 AU, Saturn 9.58 AU, Uranus 19.20 AU, Neptune 30.05 AU).',
    sourceCitation: 'NASA Planetary Fact Sheet',
  },
  {
    id: 'kuiper-belt',
    name: 'Kuiper Belt Core Region',
    category: 'outer-system',
    distanceAu: 43.4,
    distanceDisplay: '~30–50 AU (Arrokoth ~43.4 AU)',
    lightTimeLabel: '~6.0 hours one-way',
    statusTag: 'Historical Spacecraft Milestone',
    summary: 'Trans-Neptunian icy belt explored in-situ by NASA New Horizons during the 2019 Arrokoth flyby.',
    sourceCitation: 'NASA / JHUAPL New Horizons Mission Records',
  },
  {
    id: 'heliopause',
    name: 'Heliopause Boundary',
    category: 'heliosphere',
    distanceAu: 121.6,
    distanceDisplay: '~119–122 AU (~18.2 billion km)',
    lightTimeLabel: '~16.85 hours one-way',
    statusTag: 'Historical Spacecraft Milestone',
    summary: 'Boundary where solar-wind pressure balances the Very Local Interstellar Medium; crossed by Voyager 1 (~121.6 AU, 2012) and Voyager 2 (~119 AU, 2018).',
    sourceCitation: 'NASA JPL Voyager Interstellar Mission',
  },
  {
    id: 'one-light-day-voyager',
    name: 'One Light-Day & Voyager 1 (Nov 2026)',
    category: 'heliosphere',
    distanceAu: ONE_LIGHT_DAY_AU,
    distanceDisplay: '25.902 billion km (173.14 AU)',
    lightTimeLabel: '24 h 00 m (1.000 light-day)',
    statusTag: 'Proposed SUPER VOYAGER Benchmark',
    summary: 'Voyager 1 reached 1 light-day on 18 Nov 2026 (~49.2 yr post-launch at ~17.0 km/s). SUPER VOYAGER proposes an illustrative 25-year target benchmark (~32.85 km/s avg) to reach this distance—not yet an achieved capability.',
    sourceCitation: 'NASA (18 Nov 2026) · SUPER VOYAGER SV-001A',
  },
  {
    id: 'one-light-year',
    name: 'One Light-Year',
    category: 'interstellar',
    distanceAu: ONE_LIGHT_YEAR_AU,
    distanceDisplay: '9.461 trillion km (63,241 AU)',
    lightTimeLabel: '1.000 Julian year (8,766 hr)',
    statusTag: 'Verified Astronomical Constant',
    summary: 'Nearly 365.25× farther than one light-day; well beyond the inner Oort Cloud onset.',
    sourceCitation: 'IAU Julian Year Definition (365.25 d)',
  },
  {
    id: 'proxima-centauri',
    name: 'Proxima Centauri (Nearest Star)',
    category: 'interstellar',
    distanceAu: 4.246 * ONE_LIGHT_YEAR_AU,
    distanceDisplay: '40.17 trillion km (~268,550 AU)',
    lightTimeLabel: '4.246 light-years',
    statusTag: 'Deferred Outside Baseline',
    summary: 'Nearest known stellar system; explicitly deferred outside SUPER VOYAGER SV-001A (~38,700 yr transit even at 32.85 km/s).',
    sourceCitation: 'ESA Gaia DR3 Parallax (~768.07 mas)',
  },
];

export interface LightUnitComparisonRow {
  unit: string;
  durationBase: string;
  distanceKm: number;
  distanceAuLabel: string;
  analogy: string;
}

export const LIGHT_UNIT_COMPARISONS: LightUnitComparisonRow[] = [
  {
    unit: '1 Light-Second',
    durationBase: '1 second',
    distanceKm: ONE_LIGHT_SECOND_KM,
    distanceAuLabel: '0.00200 AU',
    analogy: '~78% of the Earth–Moon distance (~7.5× Earth’s equator).',
  },
  {
    unit: '1 Light-Minute',
    durationBase: '60 seconds',
    distanceKm: ONE_LIGHT_MINUTE_KM,
    distanceAuLabel: '0.120 AU',
    analogy: 'About 12% of the Earth–Sun distance (~18.0 million km).',
  },
  {
    unit: '1 Light-Hour',
    durationBase: '3,600 seconds',
    distanceKm: ONE_LIGHT_HOUR_KM,
    distanceAuLabel: '7.214 AU',
    analogy: 'Beyond Jupiter’s orbit (5.20 AU) approaching Saturn (9.58 AU).',
  },
  {
    unit: '1 Light-Day',
    durationBase: '86,400 seconds',
    distanceKm: ONE_LIGHT_DAY_KM,
    distanceAuLabel: '173.14 AU',
    analogy: '5.76× Neptune’s orbit; Voyager 1 took ~49.2 years to reach this threshold.',
  },
  {
    unit: '1 Light-Year',
    durationBase: '31,557,600 seconds',
    distanceKm: ONE_LIGHT_YEAR_KM,
    distanceAuLabel: '63,241 AU',
    analogy: '365.25 light-days; ~23.5% of the journey to Proxima Centauri.',
  },
];
