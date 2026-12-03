import React, { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, Clock } from 'lucide-react';
import type { ObservationMetricKey, ParsedObservationPoint } from '../../constants/fhirTerminology';
import {
  calculateBmiFromVitals,
  formatDateShort,
  formatDateTime,
  isMeasurementOutdated,
  METRIC_DEFINITIONS,
} from '../../constants/fhirTerminology';
import { ClinicalTrendChart } from '../ClinicalTrendChart';
import { CardHeader, StatusIndicator, SurfaceCard } from '../ui/DesignSystem';

interface ClinicalProfileTabProps {
  metrics: Record<ObservationMetricKey, ParsedObservationPoint[]>;
}

const GLYCEMIC_KEYS: ObservationMetricKey[] = [
  'hba1c',
  'fastingGlucose',
  'postprandialGlucose',
  'randomGlucose',
];

const LIPID_KEYS: ObservationMetricKey[] = [
  'ldl',
  'hdl',
  'totalCholesterol',
  'triglycerides',
];

const RENAL_KEYS: ObservationMetricKey[] = ['creatinine', 'egfr', 'uacr'];

export const ClinicalProfileTab: React.FC<ClinicalProfileTabProps> = ({ metrics }) => {
  const [expandedMetric, setExpandedMetric] = useState<ObservationMetricKey | null>(null);

  const latestTir = metrics.cgmTir[0];
  const latestTbr = metrics.cgmTbr[0];
  const latestTar = metrics.cgmTar[0];
  const hasCgm = Boolean(latestTir || latestTbr || latestTar);

  const latestWeight = metrics.weight[0];
  const latestHeight = metrics.height[0];
  const directBmi = metrics.bmi[0];
  const calcBmi = !directBmi ? calculateBmiFromVitals(latestHeight, latestWeight) : null;
  const latestBp = metrics.bp[0];
  const hypoEpisodes = metrics.hypoglycemia;

  const renderMetricRow = (key: ObservationMetricKey) => {
    const def = METRIC_DEFINITIONS[key];
    const list = metrics[key];
    const latest = list[0];
    const outdated = latest ? isMeasurementOutdated(latest.dateIso, def.staleMonths || 6) : false;
    const isExpanded = expandedMetric === key;

    return (
      <div key={key} className="border-b border-[#E2E9E4] dark:border-[#23383B] last:border-b-0">
        <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC]">{def.label}</div>
            <div className="text-xs text-[#253A3A]/55 dark:text-[#9AB2AE] mt-0.5">
              LOINC {def.loincCodes[0]}
              {def.referenceText ? ` · ${def.referenceText}` : ''}
            </div>
          </div>

          <div className="flex items-center gap-4 sm:text-end">
            {latest ? (
              <div>
                <div className="font-mono text-sm font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                  {latest.displayValue}{' '}
                  <span className="text-xs font-normal text-[#253A3A]/60 dark:text-[#9AB2AE]">{latest.unit}</span>
                </div>
                <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums flex items-center sm:justify-end gap-1.5 mt-0.5">
                  <span>{formatDateShort(latest.dateIso)}</span>
                  {outdated && (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                      <Clock className="w-3 h-3" />
                      Outdated (&gt;{def.staleMonths}m)
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <StatusIndicator tone="neutral" label="Missing · Not recorded" />
            )}

            {list.length > 0 && (
              <button
                type="button"
                onClick={() => setExpandedMetric(isExpanded ? null : key)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] border border-[#E2E9E4] dark:border-[#23383B] rounded-lg hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer whitespace-nowrap"
              >
                History ({list.length})
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>

        {isExpanded && list.length > 0 && (
          <div className="px-5 pb-4 pt-2 bg-[#F4F7F2]/70 dark:bg-[#142326] border-t border-[#E2E9E4]/70 dark:border-[#23383B]">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="text-[#253A3A]/65 dark:text-[#9AB2AE] border-b border-[#E2E9E4] dark:border-[#23383B]">
                  <th className="py-2 font-medium text-start">Date &amp; Time</th>
                  <th className="py-2 font-medium text-start">Result</th>
                  <th className="py-2 font-medium text-start">Code / Source</th>
                  <th className="py-2 font-medium text-start">Note / Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E9E4]/70 dark:divide-[#23383B]">
                {list.map((pt) => (
                  <tr key={pt.id}>
                    <td className="py-2 text-[#253A3A]/75 dark:text-[#C4D6D0] tabular-nums">{formatDateTime(pt.dateIso)}</td>
                    <td className="py-2 font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                      {pt.displayValue} {pt.unit}
                    </td>
                    <td className="py-2 text-[#253A3A]/70 dark:text-[#9AB2AE] font-mono">
                      {pt.loincCode || '—'} · {pt.codeText}
                    </td>
                    <td className="py-2 text-[#253A3A]/70 dark:text-[#9AB2AE]">
                      {pt.interpretation || pt.note || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <SurfaceCard noPadding>
        <CardHeader
          title="Glycemic Control Indicators"
          subtitle="Retrieved from FHIR Observation resources; missing measurements are explicitly marked."
        />
        <div>{GLYCEMIC_KEYS.map(renderMetricRow)}</div>
      </SurfaceCard>

      <SurfaceCard>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              Continuous Glucose Monitoring (CGM) Metrics
            </h3>
            <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5">
              Time in Range (70–180 mg/dL), Time Below Range (&lt;70 mg/dL), Time Above Range (&gt;180 mg/dL)
            </p>
          </div>
          {latestTir?.dateIso && (
            <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums">
              Latest report: {formatDateShort(latestTir.dateIso)}
            </span>
          )}
        </div>

        {!hasCgm ? (
          <div className="border border-dashed border-[#D3DED7] dark:border-[#2A4246] bg-[#F4F7F2]/60 dark:bg-[#142326] rounded-xl py-6 px-4 text-center text-xs text-[#253A3A]/65 dark:text-[#9AB2AE]">
            No CGM Time in Range (TIR), Time Below Range (TBR), or Time Above Range (TAR) observations recorded on the FHIR server.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3.5 bg-[#F4F7F2]/50 dark:bg-[#17272A]">
                <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE]">Time Below Range (&lt;70 mg/dL)</div>
                <div className="mt-1 font-mono text-xl font-semibold text-red-700 dark:text-red-400 tabular-nums">
                  {latestTbr ? `${latestTbr.displayValue}${latestTbr.unit}` : 'Not recorded'}
                </div>
                <div className="text-xs text-[#253A3A]/55 dark:text-[#9AB2AE] mt-1">Target &lt; 4%</div>
              </div>
              <div className="border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3.5 bg-[#BDE5D5]/25 dark:bg-[#1D4E52]/50">
                <div className="text-xs text-[#253A3A]/65 dark:text-[#C4D6D0]">Time in Range (70–180 mg/dL)</div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                  {latestTir ? `${latestTir.displayValue}${latestTir.unit}` : 'Not recorded'}
                </div>
                <div className="text-xs text-[#253A3A]/55 dark:text-[#9AB2AE] mt-1">Target &gt; 70%</div>
              </div>
              <div className="border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3.5 bg-[#F4F7F2]/50 dark:bg-[#17272A]">
                <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE]">Time Above Range (&gt;180 mg/dL)</div>
                <div className="mt-1 font-mono text-xl font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                  {latestTar ? `${latestTar.displayValue}${latestTar.unit}` : 'Not recorded'}
                </div>
                <div className="text-xs text-[#253A3A]/55 dark:text-[#9AB2AE] mt-1">Target &lt; 25%</div>
              </div>
            </div>

            {latestTir?.value !== undefined && (
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#F4F7F2] dark:bg-[#17272A]">
                <div
                  style={{ width: `${Math.min(100, Math.max(0, latestTbr?.value || 0))}%` }}
                  className="bg-red-600"
                  title={`TBR: ${latestTbr?.value ?? 0}%`}
                />
                <div
                  style={{ width: `${Math.min(100, Math.max(0, latestTir.value))}%` }}
                  className="bg-[#48A999]"
                  title={`TIR: ${latestTir.value}%`}
                />
                <div
                  style={{ width: `${Math.min(100, Math.max(0, latestTar?.value || 0))}%` }}
                  className="bg-amber-500"
                  title={`TAR: ${latestTar?.value ?? 0}%`}
                />
              </div>
            )}
          </div>
        )}
      </SurfaceCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ClinicalTrendChart
          title="HbA1c Trend"
          unit="%"
          targetThreshold={7.0}
          targetLabel="General target < 7.0%"
          points={metrics.hba1c
            .filter((p) => p.value !== undefined)
            .map((p) => ({
              id: p.id,
              dateIso: p.dateIso,
              timestamp: p.timestamp,
              value: p.value!,
              unit: p.unit,
            }))}
        />
        <ClinicalTrendChart
          title="Fasting & Blood Glucose Trend"
          unit="mg/dL"
          targetThreshold={130}
          targetLabel="Preprandial upper target 130 mg/dL"
          points={[...metrics.fastingGlucose, ...metrics.randomGlucose]
            .filter((p) => p.value !== undefined)
            .map((p) => ({
              id: p.id,
              dateIso: p.dateIso,
              timestamp: p.timestamp,
              value: p.value!,
              unit: p.unit,
            }))}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SurfaceCard noPadding>
          <CardHeader title="Lipid Profile" />
          <div>{LIPID_KEYS.map(renderMetricRow)}</div>
        </SurfaceCard>

        <SurfaceCard noPadding>
          <CardHeader title="Renal Function & Albuminuria" />
          <div>{RENAL_KEYS.map(renderMetricRow)}</div>
        </SurfaceCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SurfaceCard>
          <h3 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC] mb-3">
            Anthropometrics &amp; Blood Pressure
          </h3>
          <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#253A3A]/70 dark:text-[#9AB2AE]">Blood Pressure</span>
              <span className="font-mono font-medium text-[#253A3A] dark:text-[#E6F0EC] tabular-nums">
                {latestBp
                  ? `${latestBp.displayValue} ${latestBp.unit} · ${formatDateShort(latestBp.dateIso)}`
                  : 'Not recorded'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#253A3A]/70 dark:text-[#9AB2AE]">Body Weight</span>
              <span className="font-mono font-medium text-[#253A3A] dark:text-[#E6F0EC] tabular-nums">
                {latestWeight
                  ? `${latestWeight.displayValue} ${latestWeight.unit} · ${formatDateShort(latestWeight.dateIso)}`
                  : 'Not recorded'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[#253A3A]/70 dark:text-[#9AB2AE]">BMI</span>
              <span className="font-mono font-medium text-[#253A3A] dark:text-[#E6F0EC] tabular-nums text-end">
                {directBmi
                  ? `${directBmi.displayValue} ${directBmi.unit} (Measured · ${formatDateShort(directBmi.dateIso)})`
                  : calcBmi
                    ? `${calcBmi.value} kg/m² (Calculated from height & weight)`
                    : 'Not recorded'}
              </span>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <h3 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              Documented Hypoglycemia Episodes ({hypoEpisodes.length})
            </h3>
          </div>
          {hypoEpisodes.length === 0 ? (
            <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
              No hypoglycemia observations or glucose readings &lt; 70 mg/dL (3.9 mmol/L) found on the FHIR server.
            </p>
          ) : (
            <ul className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-xs">
              {hypoEpisodes.slice(0, 8).map((ep) => (
                <li key={ep.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-medium text-red-700 dark:text-red-400 font-mono tabular-nums">
                    {ep.displayValue}
                  </span>
                  <span className="text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums">
                    {formatDateTime(ep.dateIso)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
};
