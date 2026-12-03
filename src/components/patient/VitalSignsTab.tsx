import React from 'react';
import type { ObservationMetricKey, ParsedObservationPoint } from '../../constants/fhirTerminology';
import {
  calculateBmiFromVitals,
  formatDateTime,
  METRIC_DEFINITIONS,
} from '../../constants/fhirTerminology';
import { ClinicalTrendChart } from '../ClinicalTrendChart';
import { CardHeader, StatusIndicator, SurfaceCard } from '../ui/DesignSystem';

interface VitalSignsTabProps {
  metrics: Record<ObservationMetricKey, ParsedObservationPoint[]>;
}

const VITAL_KEYS: ObservationMetricKey[] = [
  'bp',
  'heartRate',
  'temperature',
  'respiratoryRate',
  'spo2',
  'height',
  'weight',
];

export const VitalSignsTab: React.FC<VitalSignsTabProps> = ({ metrics }) => {
  const latestHeight = metrics.height[0];
  const latestWeight = metrics.weight[0];
  const directBmi = metrics.bmi[0];
  const calcBmi = !directBmi ? calculateBmiFromVitals(latestHeight, latestWeight) : null;

  const allVitalsHistory = [
    ...metrics.bp,
    ...metrics.heartRate,
    ...metrics.temperature,
    ...metrics.respiratoryRate,
    ...metrics.spo2,
    ...metrics.height,
    ...metrics.weight,
    ...metrics.bmi,
  ].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {VITAL_KEYS.map((key) => {
          const def = METRIC_DEFINITIONS[key];
          const latest = metrics[key][0];
          return (
            <SurfaceCard key={key} className="p-4">
              <div className="text-xs font-medium text-[#253A3A]/65 dark:text-[#9AB2AE]">{def.label}</div>
              {latest ? (
                <>
                  <div className="mt-2 font-mono text-2xl font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                    {latest.displayValue}{' '}
                    <span className="text-xs font-normal text-[#253A3A]/60 dark:text-[#9AB2AE]">{latest.unit}</span>
                  </div>
                  <div className="mt-1 text-xs text-[#253A3A]/55 dark:text-[#9AB2AE] tabular-nums">
                    {formatDateTime(latest.dateIso)}
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-2">
                    <StatusIndicator tone="neutral" label="Missing measurement" />
                  </div>
                  <div className="mt-2 text-xs text-[#253A3A]/45 dark:text-[#9AB2AE]/75">
                    LOINC {def.loincCodes[0]} not recorded
                  </div>
                </>
              )}
            </SurfaceCard>
          );
        })}

        <SurfaceCard className="p-4">
          <div className="text-xs font-medium text-[#253A3A]/65 dark:text-[#9AB2AE]">
            BMI {directBmi ? '(Measured)' : calcBmi ? '(Calculated)' : ''}
          </div>
          {directBmi ? (
            <>
              <div className="mt-2 font-mono text-2xl font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                {directBmi.displayValue}{' '}
                <span className="text-xs font-normal text-[#253A3A]/60 dark:text-[#9AB2AE]">{directBmi.unit}</span>
              </div>
              <div className="mt-1 text-xs text-[#253A3A]/55 dark:text-[#9AB2AE] tabular-nums">
                Measured · {formatDateTime(directBmi.dateIso)}
              </div>
            </>
          ) : calcBmi ? (
            <>
              <div className="mt-2 font-mono text-2xl font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                {calcBmi.value}{' '}
                <span className="text-xs font-normal text-[#253A3A]/60 dark:text-[#9AB2AE]">kg/m²</span>
              </div>
              <div className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                Calculated from {calcBmi.weightLabel} &amp; {calcBmi.heightLabel} (not directly measured)
              </div>
            </>
          ) : (
            <>
              <div className="mt-2">
                <StatusIndicator tone="neutral" label="Missing measurement" />
              </div>
              <div className="mt-2 text-xs text-[#253A3A]/45 dark:text-[#9AB2AE]/75">
                Requires BMI or both height and weight
              </div>
            </>
          )}
        </SurfaceCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ClinicalTrendChart
          title="Blood Pressure Trend"
          unit="mmHg"
          primaryLabel="Systolic"
          secondaryLabel="Diastolic"
          targetThreshold={130}
          targetLabel="Systolic target < 130 mmHg"
          points={metrics.bp
            .filter((p) => p.systolic !== undefined)
            .map((p) => ({
              id: p.id,
              dateIso: p.dateIso,
              timestamp: p.timestamp,
              value: p.systolic!,
              secondaryValue: p.diastolic,
              unit: p.unit,
            }))}
        />

        <ClinicalTrendChart
          title="Body Weight Trend"
          unit={latestWeight?.unit || 'kg'}
          points={metrics.weight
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

      <SurfaceCard noPadding>
        <CardHeader title={`Historical Vital Sign Observations (${allVitalsHistory.length})`} />
        {allVitalsHistory.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#253A3A]/60 dark:text-[#9AB2AE]">
            No vital sign observations recorded for this patient on the FHIR server.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/80 dark:bg-[#142326] text-xs font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
                  <th className="py-2.5 px-4 text-start">Measurement</th>
                  <th className="py-2.5 px-4 text-start">Value</th>
                  <th className="py-2.5 px-4 text-start">Date &amp; Time</th>
                  <th className="py-2.5 px-4 text-start">LOINC Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-xs">
                {allVitalsHistory.slice(0, 40).map((pt) => (
                  <tr key={pt.id} className="hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70">
                    <td className="py-2.5 px-4 font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                      {METRIC_DEFINITIONS[pt.metricKey].label}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                      {pt.displayValue} {pt.unit}
                    </td>
                    <td className="py-2.5 px-4 text-[#253A3A]/70 dark:text-[#C4D6D0] tabular-nums">
                      {formatDateTime(pt.dateIso)}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[#253A3A]/55 dark:text-[#9AB2AE]">
                      {pt.loincCode || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
};
