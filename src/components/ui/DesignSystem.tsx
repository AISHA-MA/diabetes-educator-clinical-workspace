import React from 'react';

interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export const SurfaceCard: React.FC<SurfaceCardProps> = ({
  children,
  className = '',
  noPadding = false,
}) => (
  <div className={`dh-card ${noPadding ? 'overflow-hidden' : 'p-5'} ${className}`}>
    {children}
  </div>
);

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  action,
  className = '',
}) => (
  <div
    className={`px-5 py-4 border-b border-[#E2E9E4] dark:border-[#23383B] flex flex-wrap items-center justify-between gap-3 ${className}`}
  >
    <div>
      <h3 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">{title}</h3>
      {subtitle && (
        <p className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] mt-0.5">{subtitle}</p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

interface KpiStatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  accentTone?: 'teal' | 'mint' | 'amber' | 'neutral';
  action?: React.ReactNode;
}

export const KpiStatCard: React.FC<KpiStatCardProps> = ({
  label,
  value,
  sublabel,
  icon,
  accentTone = 'teal',
  action,
}) => {
  const iconBg =
    accentTone === 'amber'
      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
      : accentTone === 'mint'
        ? 'bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/65 text-[#164E52] dark:text-[#7AD4C3]'
        : 'bg-[#BDE5D5]/35 dark:bg-[#1D4E52]/55 text-[#164E52] dark:text-[#7AD4C3]';

  return (
    <div className="dh-card p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-[#253A3A]/70 dark:text-[#9AB2AE]">{label}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          {icon}
        </div>
      </div>

      <div>
        <div className="font-mono text-2xl font-semibold text-[#253A3A] dark:text-[#E6F0EC] tabular-nums tracking-tight">
          {value}
        </div>
        {sublabel && (
          <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]/85 mt-1">{sublabel}</div>
        )}
      </div>

      {action && (
        <div className="pt-2 border-t border-[#E2E9E4]/70 dark:border-[#23383B]">{action}</div>
      )}
    </div>
  );
};

interface StatusIndicatorProps {
  tone: 'success' | 'warning' | 'danger' | 'neutral' | 'teal';
  label: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ tone, label }) => {
  const styles = {
    success:
      'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70',
    warning:
      'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/70',
    danger:
      'text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800/70',
    teal: 'text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/40 dark:bg-[#1D4E52]/70 border-[#48A999]/40 dark:border-[#48A999]/50',
    neutral:
      'text-[#253A3A]/80 dark:text-[#C4D6D0] bg-[#F4F7F2] dark:bg-[#17272A] border-[#E2E9E4] dark:border-[#23383B]',
  };
  const dotColors = {
    success: 'bg-emerald-600 dark:bg-emerald-400',
    warning: 'bg-amber-600 dark:bg-amber-400',
    danger: 'bg-red-600 dark:bg-red-400',
    teal: 'bg-[#164E52] dark:bg-[#48A999]',
    neutral: 'bg-slate-400 dark:bg-slate-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap ${styles[tone]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[tone]}`} />
      <span>{label}</span>
    </span>
  );
};

interface SectionHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  actions,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 className="text-xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="text-xs sm:text-sm text-[#253A3A]/70 dark:text-[#9AB2AE] mt-1 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);
