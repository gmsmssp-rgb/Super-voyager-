import React from 'react';
import { AlertTriangle, Clock, Database, Radio } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ThreeTierCommsDiagram } from '../components/ConceptualVisuals';
import { COMM_DELAY_TABLE, DOWNLINK_PRIORITY_QUEUE } from '../data/missionData';
import type { PageId } from '../types/mission';

interface CommunicationsDataPageProps {
  onNavigate: (page: PageId) => void;
}

export const CommunicationsDataPage: React.FC<CommunicationsDataPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 07 · COMMUNICATIONS & DATA SYSTEMS"
        title="Deep-Space Telemetry, Latency & Data Prioritisation"
        subtitle="Bridging 25.9 billion kilometres through hybrid RF and optical communications strategies, onboard triage queues, and cross-probe clock provenance."
        breadcrumbLabel="Communications & Data"
        onNavigate={onNavigate}
        metadataLine="24h One-Way / 48h Round-Trip at 173.14 AU · RF Heritage Baseline + Experimental Optical Downlink"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Communication Delay & Solar Intensity Table */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            <Clock className="h-4 w-4" />
            <span>Distance–Latency & Irradiance Scaling</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            One-Way Light Time, Round-Trip Latency & Solar Flux Collapse
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#55C8F2]/25 bg-[#10243C] font-mono text-xs text-[#55C8F2]">
                  <th className="px-4 py-3">Heliocentric Distance</th>
                  <th className="px-4 py-3">Metric Distance</th>
                  <th className="px-4 py-3">One-Way Delay</th>
                  <th className="px-4 py-3">Round-Trip Time</th>
                  <th className="px-4 py-3">Solar Flux Ratio</th>
                  <th className="px-4 py-3">Operational Consequence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#55C8F2]/12">
                {COMM_DELAY_TABLE.map((row) => (
                  <tr key={row.distanceAU} className="hover:bg-[#10243C]/45">
                    <td className="px-4 py-3 font-semibold text-white">{row.distanceAU}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#B8C6D5] tabular-nums">
                      {row.distanceKm}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#55C8F2] tabular-nums">
                      {row.oneWayTime}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#FF9933] tabular-nums">
                      {row.roundTripTime}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-white tabular-nums">
                      {row.solarIntensity}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#B8C6D5]">
                      {row.operationalImplication}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <ThreeTierCommsDiagram />

        {/* RF vs Optical vs Hybrid Comparison */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
            <div className="flex items-center gap-2 font-mono text-xs text-[#55C8F2]">
              <Radio className="h-4 w-4" />
              <span>FLIGHT HERITAGE BASELINE</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              X / Ka-Band Deep-Space RF
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              Proven across Voyager (~160 bps normal science at &gt;160 AU), New Horizons, and DSN 70m array operations. Offers wide beam tolerances and all-weather ground reception, making RF mandatory for critical commanding and emergency safing beacons.
            </p>
          </div>

          <div className="border border-[#FF9933]/35 bg-[#10243C]/60 p-6">
            <div className="font-mono text-xs text-[#FF9933]">EXPERIMENTAL HIGH-RATE PATH</div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Optical / Laser Downlink (DSOC Lineage)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              NASA’s Deep Space Optical Communications (DSOC) demonstrated laser telemetry across planetary distances. However, optical link closure at 173.14 AU has <strong>not been demonstrated</strong> and faces severe pointing jitter, photon-starved SNR, and Earth cloud-cover outage challenges.
            </p>
          </div>

          <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
            <div className="font-mono text-xs text-[#55C8F2]">PROPOSED ARCHITECTURE</div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Hybrid RF + Optical With RF Fallback
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              The Mothercraft pairs a baseline X/Ka-band RF subsystem for guaranteed telemetry with an optional optical transceiver for opportunistic raw waveform dumps. Probes link via local RF to the Mothercraft, while direct-to-Earth probe emergency beacons remain under evaluation (U-07).
            </p>
          </div>
        </section>

        {/* Five-Level Data Prioritisation Queue + Provenance */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            <Database className="h-4 w-4" />
            <span>Onboard Telemetry Triage</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Five-Tier Downlink Prioritisation & Provenance Synchronization
          </h2>

          <div className="mt-5 space-y-3">
            {DOWNLINK_PRIORITY_QUEUE.map((tier) => (
              <div
                key={tier.priority}
                className="grid grid-cols-1 gap-3 border border-[#55C8F2]/15 bg-[#071525] p-4 md:grid-cols-12"
              >
                <div className="md:col-span-4 font-mono text-xs font-bold text-[#55C8F2]">
                  {tier.priority}
                </div>
                <div className="md:col-span-4 text-xs leading-relaxed text-white">
                  {tier.contents}
                </div>
                <div className="md:col-span-4 text-xs leading-relaxed text-[#B8C6D5]">
                  {tier.handling}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-3 border border-[#FF9933]/35 bg-[#10243C]/65 p-4 text-xs leading-relaxed text-[#B8C6D5]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9933]" />
            <div>
              <strong className="text-white">Unresolved Link Budgets (U-06):</strong>{' '}
              Specific downlink bitrates (bps/kbps), transmitter RF/laser wattage, and Mothercraft HGA diameter are intentionally left open pending bus mass and power convergence.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
