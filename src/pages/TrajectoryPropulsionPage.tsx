import React from 'react';
import { AlertTriangle, Compass, Gauge, Orbit } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { TrajectoryComparisonChart } from '../components/ConceptualVisuals';
import { PROPULSION_OPTIONS, TRAJECTORY_BENCHMARKS } from '../data/missionData';
import type { PageId } from '../types/mission';

interface TrajectoryPropulsionPageProps {
  onNavigate: (page: PageId) => void;
}

export const TrajectoryPropulsionPage: React.FC<TrajectoryPropulsionPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 05 · TRAJECTORY & PROPULSION"
        title="One-Light-Day Benchmark & Propulsion Feasibility"
        subtitle="Evaluating the escape velocities required to reach 173.14 AU within 25, 30, or 40 years against Voyager 1’s historical benchmark and candidate propulsion systems."
        breadcrumbLabel="Trajectory & Propulsion"
        onNavigate={onNavigate}
        metadataLine="1 Light-Day = 25.902 × 10⁹ km ≈ 173.14 AU · 25-Yr Ratio ≈ 32.85 km/s (~1.9× Voyager 1)"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Benchmark Derivation Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
            <div className="font-mono text-xs text-[#55C8F2]">DISTANCE BENCHMARK</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              173.14 AU
            </div>
            <p className="mt-1.5 font-mono text-xs text-[#B8C6D5]">
              299,792.458 km/s × 86,400 s = 25.902 × 10⁹ km
            </p>
          </div>
          <div className="border border-[#FF9933]/35 bg-[#10243C]/65 p-5">
            <div className="font-mono text-xs text-[#FF9933]">25-YEAR TARGET RATIO</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              32.85 km/s
            </div>
            <p className="mt-1.5 font-mono text-xs text-[#B8C6D5]">
              6.93 AU/yr · 1.93× Voyager 1 average speed
            </p>
          </div>
          <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
            <div className="font-mono text-xs text-[#55C8F2]">30 / 40-YEAR TRADE BAND</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              27.4 / 20.5 km/s
            </div>
            <p className="mt-1.5 font-mono text-xs text-[#B8C6D5]">
              5.77 AU/yr (30 yr) · 4.33 AU/yr (40 yr)
            </p>
          </div>
          <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
            <div className="font-mono text-xs text-[#B8C6D5]">HISTORICAL ANCHOR</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              ~17.0 km/s
            </div>
            <p className="mt-1.5 font-mono text-xs text-[#B8C6D5]">
              Voyager 1 reached 1 light-day on 18 Nov 2026
            </p>
          </div>
        </section>

        {/* Interactive Distance-Time SVG Chart */}
        <TrajectoryComparisonChart />

        {/* Benchmark Comparison Table */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            <Gauge className="h-4 w-4" />
            <span>Arithmetic Transit Comparison Table</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Transit Regimes to One Light-Day (173.14 AU)
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#55C8F2]/25 bg-[#10243C] font-mono text-xs text-[#55C8F2]">
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Avg. Speed</th>
                  <th className="px-4 py-3">Heliocentric Rate</th>
                  <th className="px-4 py-3">Voyager 1 Ratio</th>
                  <th className="px-4 py-3">Analytical Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#55C8F2]/12">
                {TRAJECTORY_BENCHMARKS.map((row) => (
                  <tr key={row.scenario} className="hover:bg-[#10243C]/45">
                    <td className="px-4 py-3 font-semibold text-white">{row.scenario}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#55C8F2] tabular-nums">
                      {row.durationYears} yr
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-white tabular-nums">
                      {row.avgSpeedKmS} km/s
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#B8C6D5] tabular-nums">
                      {row.avgSpeedAuYr} AU/yr
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#FF9933]">
                      {row.voyagerRatio}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#B8C6D5]">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Candidate Propulsion Families */}
        <section>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            <Orbit className="h-4 w-4" />
            <span>Propulsion Architecture Assessment</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Candidate Propulsion Families & Maturity
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {PROPULSION_OPTIONS.map((prop) => (
              <div
                key={prop.id}
                className="flex flex-col justify-between border border-[#55C8F2]/20 bg-[#0A1B2E] p-6"
              >
                <div>
                  <div className="font-mono text-xs text-[#55C8F2]">{prop.maturity}</div>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-white">{prop.name}</h3>
                  <p className="mt-2 font-mono text-xs text-[#FF9933]">{prop.cruiseRegime}</p>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <div className="font-mono text-[11px] uppercase text-white">Advantages</div>
                      <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#B8C6D5]">
                        {prop.advantages.map((a) => (
                          <li key={a}>+ {a}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-mono text-[11px] uppercase text-[#FF9933]">Limitations</div>
                      <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#B8C6D5]">
                        {prop.limitations.map((l) => (
                          <li key={l}>− {l}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#55C8F2]/15 pt-3 text-xs text-[#B8C6D5]">
                  <strong className="text-white">Assessment:</strong> {prop.verdict}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Explicit Proxima Centauri & Trajectory Validation Caveats */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex items-start gap-3 border border-[#FF9933]/40 bg-[#10243C]/70 p-5 text-xs leading-relaxed text-[#B8C6D5]">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF9933]" />
            <div>
              <strong className="text-white">Not a Validated Trajectory Simulation:</strong>{' '}
              The 32.85 km/s figure is an arithmetic distance-over-time ratio across 25 years. Actual escape profiles depend on total seven-spacecraft wet mass (U-03), Jupiter ephemeris windows, gravity-well losses, and heat-shield penalties during any Solar Oberth burn.
            </div>
          </div>
          <div className="flex items-start gap-3 border border-[#55C8F2]/25 bg-[#0A1B2E] p-5 text-xs leading-relaxed text-[#B8C6D5]">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#55C8F2]" />
            <div>
              <strong className="text-white">Proxima Centauri Deferred:</strong>{' '}
              At ~32.85 km/s (~0.011% speed of light), traversing 4.24 light-years to Proxima Centauri would require ~38,700 years. Nearest-star flybys are explicitly excluded from SUPER VOYAGER’s SV-001A baseline.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
