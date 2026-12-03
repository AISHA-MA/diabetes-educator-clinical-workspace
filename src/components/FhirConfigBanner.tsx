import React from 'react';
import { AlertCircle, RefreshCw, ServerOff } from 'lucide-react';
import type { FhirProxyStatus } from '../types/fhir';

interface FhirConfigBannerProps {
  status: FhirProxyStatus | null;
  error?: string | null;
  onRetry: () => void;
  retrying?: boolean;
}

export const FhirConfigBanner: React.FC<FhirConfigBannerProps> = ({
  status,
  error,
  onRetry,
  retrying,
}) => {
  if (status && !status.configured) {
    return (
      <div className="dh-card border-amber-300/80 dark:border-amber-700/60 p-6">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 shrink-0">
            <ServerOff className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              FHIR R4 Server Configuration Required
            </h3>
            <p className="text-sm text-[#253A3A]/75 dark:text-[#C4D6D0] mt-1 max-w-3xl leading-relaxed">
              This clinical workspace reads and writes all patient records directly via a configured HL7 FHIR R4 server.
              To connect your FHIR server, add the following environment secrets in the Secrets panel:
            </p>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl">
              <div className="border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3.5 bg-[#F4F7F2] dark:bg-[#17272A]">
                <div className="text-xs font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                  FHIR_SERVER_URL
                </div>
                <div className="text-xs text-[#253A3A]/75 dark:text-[#C4D6D0] mt-1">
                  Base R4 endpoint URL (e.g. <span className="font-mono">https://fhir.example.org/r4</span>)
                </div>
              </div>
              <div className="border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3.5 bg-[#F4F7F2] dark:bg-[#17272A]">
                <div className="text-xs font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                  FHIR_ACCESS_TOKEN
                </div>
                <div className="text-xs text-[#253A3A]/75 dark:text-[#C4D6D0] mt-1">
                  Bearer token sent securely by the backend proxy as{' '}
                  <span className="font-mono">Authorization: Bearer &lt;TOKEN&gt;</span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onRetry}
                disabled={retrying}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
                {retrying ? 'Checking Connection...' : 'Verify FHIR Connection'}
              </button>
              <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                No clinical mock data is substituted while disconnected.
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dh-card border-red-300 dark:border-red-800/70 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                FHIR Server Request Error
              </h4>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1 break-words">{error}</p>
              {status?.configured && !status.hasToken && (
                <p className="text-xs text-amber-700 dark:text-amber-300 mt-2">
                  Note: <span className="font-mono">FHIR_ACCESS_TOKEN</span> is not currently set. Add it as a secret if your server requires Bearer authentication.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-[#F4F7F2] dark:bg-[#17272A] hover:bg-[#BDE5D5]/40 dark:hover:bg-[#1D4E52]/60 border border-[#E2E9E4] dark:border-[#23383B] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return null;
};
