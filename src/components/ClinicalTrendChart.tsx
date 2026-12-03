import React, { useMemo, useState } from 'react';
import { formatDateShort } from '../constants/fhirTerminology';

export interface ChartSeriesPoint {
  id: string;
  dateIso: string;
  timestamp: number;
  value: number;
  secondaryValue?: number;
  unit: string;
  label?: string;
}

interface ClinicalTrendChartProps {
  title: string;
  unit: string;
  points: ChartSeriesPoint[];
  primaryLabel?: string;
  secondaryLabel?: string;
  targetThreshold?: number;
  targetLabel?: string;
  height?: number;
}

export const ClinicalTrendChart: React.FC<ClinicalTrendChartProps> = ({
  title,
  unit,
  points,
  primaryLabel = 'Value',
  secondaryLabel = 'Diastolic',
  targetThreshold,
  targetLabel,
  height = 200,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const ordered = useMemo(() => {
    return [...points]
      .filter((p) => Number.isFinite(p.value))
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-16);
  }, [points]);

  if (ordered.length === 0) {
    return (
      <div className="dh-card p-5">
        <div className="flex items-baseline justify-between mb-3">
          <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">{title}</h4>
          <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">{unit}</span>
        </div>
        <div className="h-36 flex items-center justify-center border border-dashed border-[#D3DED7] dark:border-[#2A4246] rounded-xl bg-[#F4F7F2]/60 dark:bg-[#17272A]/60 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
          No historical measurements recorded for trend visualization.
        </div>
      </div>
    );
  }

  const width = 520;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allVals: number[] = [];
  for (const p of ordered) {
    allVals.push(p.value);
    if (p.secondaryValue !== undefined) allVals.push(p.secondaryValue);
  }
  if (targetThreshold !== undefined) allVals.push(targetThreshold);

  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const span = Math.max(rawMax - rawMin, 4);
  const yMin = Math.max(0, Math.floor(rawMin - span * 0.15));
  const yMax = Math.ceil(rawMax + span * 0.15);
  const yRange = Math.max(yMax - yMin, 1);

  const getX = (idx: number) => {
    if (ordered.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (ordered.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    return padTop + plotH - ((val - yMin) / yRange) * plotH;
  };

  const primaryPath = ordered
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(p.value).toFixed(1)}`)
    .join(' ');

  const areaPath =
    ordered.length > 1
      ? `${primaryPath} L ${getX(ordered.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const hasSecondary = ordered.some((p) => p.secondaryValue !== undefined);
  const secondaryPath = hasSecondary
    ? ordered
        .filter((p) => p.secondaryValue !== undefined)
        .map((p) => {
          const origIdx = ordered.indexOf(p);
          return `${origIdx === 0 ? 'M' : 'L'} ${getX(origIdx).toFixed(1)} ${getY(p.secondaryValue!).toFixed(1)}`;
        })
        .join(' ')
    : '';

  const yTicks = [yMin, Number(((yMin + yMax) / 2).toFixed(1)), yMax];
  const activePoint = hoveredIdx !== null ? ordered[hoveredIdx] : ordered[ordered.length - 1];

  return (
    <div className="dh-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">{title}</h4>
          <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5">
            {ordered.length} measurement{ordered.length === 1 ? '' : 's'}
            {targetLabel ? ` · ${targetLabel}` : ''}
          </p>
        </div>
        <div className="text-end tabular-nums">
          <span className="text-base font-semibold font-mono text-[#164E52] dark:text-[#7AD4C3]">
            {activePoint.secondaryValue !== undefined
              ? `${activePoint.value}/${activePoint.secondaryValue}`
              : activePoint.value}{' '}
            <span className="text-xs font-normal text-[#253A3A]/60 dark:text-[#9AB2AE]">
              {activePoint.unit}
            </span>
          </span>
          <div className="text-[11px] text-[#253A3A]/60 dark:text-[#9AB2AE]">
            {formatDateShort(activePoint.dateIso)}
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto" dir="ltr">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label={`${title} trend chart`}
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick, i) => {
            const y = getY(tick);
            return (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-[#E2E9E4] dark:stroke-[#23383B]"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#253A3A]/50 dark:fill-[#9AB2AE] text-[10px] font-mono tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Soft Mint subtle area under primary curve */}
          {!hasSecondary && areaPath && (
            <path
              d={areaPath}
              className="fill-[#BDE5D5] dark:fill-[#48A999]"
              fillOpacity="0.22"
            />
          )}

          {/* Target threshold reference line */}
          {targetThreshold !== undefined && (
            <g>
              <line
                x1={padLeft}
                y1={getY(targetThreshold)}
                x2={width - padRight}
                y2={getY(targetThreshold)}
                stroke="#48A999"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text
                x={width - padRight}
                y={getY(targetThreshold) - 5}
                textAnchor="end"
                className="fill-[#164E52] dark:fill-[#7AD4C3] text-[10px] font-medium"
              >
                Target {targetThreshold} {unit}
              </text>
            </g>
          )}

          {/* Secondary series */}
          {hasSecondary && secondaryPath && (
            <path
              d={secondaryPath}
              fill="none"
              stroke="#48A999"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Primary series */}
          {ordered.length > 1 && (
            <path
              d={primaryPath}
              fill="none"
              className="stroke-[#164E52] dark:stroke-[#7AD4C3]"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data points */}
          {ordered.map((p, idx) => {
            const cx = getX(idx);
            const cy = getY(p.value);
            const isActive = hoveredIdx === idx;
            return (
              <g
                key={p.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5.5 : 3.5}
                  className={
                    isActive
                      ? 'fill-[#164E52] dark:fill-[#7AD4C3] stroke-[#164E52] dark:stroke-[#7AD4C3]'
                      : 'fill-white dark:fill-[#111E20] stroke-[#164E52] dark:stroke-[#7AD4C3]'
                  }
                  strokeWidth="2"
                />
                {p.secondaryValue !== undefined && (
                  <circle
                    cx={cx}
                    cy={getY(p.secondaryValue)}
                    r={isActive ? 4.5 : 3}
                    className={
                      isActive
                        ? 'fill-[#48A999] stroke-[#48A999]'
                        : 'fill-white dark:fill-[#111E20] stroke-[#48A999]'
                    }
                    strokeWidth="2"
                  />
                )}
                <rect x={cx - 12} y={padTop} width={24} height={plotH} fill="transparent" />
              </g>
            );
          })}

          <text
            x={padLeft}
            y={height - 8}
            textAnchor="start"
            className="fill-[#253A3A]/55 dark:fill-[#9AB2AE] text-[10px] tabular-nums"
          >
            {formatDateShort(ordered[0].dateIso)}
          </text>
          {ordered.length > 1 && (
            <text
              x={width - padRight}
              y={height - 8}
              textAnchor="end"
              className="fill-[#253A3A]/55 dark:fill-[#9AB2AE] text-[10px] tabular-nums"
            >
              {formatDateShort(ordered[ordered.length - 1].dateIso)}
            </text>
          )}
        </svg>
      </div>

      {hasSecondary && (
        <div className="mt-2 pt-2.5 border-t border-[#E2E9E4] dark:border-[#23383B] flex items-center gap-4 text-xs text-[#253A3A]/75 dark:text-[#C4D6D0]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#164E52] dark:bg-[#7AD4C3] inline-block" />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#48A999] inline-block" />
            {secondaryLabel}
          </span>
        </div>
      )}
    </div>
  );
};
