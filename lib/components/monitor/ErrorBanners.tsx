import type { RunError } from "@/lib/monitor/types";

type Props = { dbError: string | null; runErrors: RunError[] };

export function ErrorBanners({ dbError, runErrors }: Props) {
  if (!dbError && runErrors.length === 0) return null;

  return (
    <>
      {dbError && (
        <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-600 sm:text-sm">
          {dbError}
        </p>
      )}
      {runErrors.length > 0 && (
        <div className="mb-5 space-y-1 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600 sm:text-sm">
          <p className="font-semibold">Last discovery run had warnings:</p>
          {runErrors.map((e, i) => (
            <p key={i}>
              {e.source}: {e.message}
            </p>
          ))}
        </div>
      )}
    </>
  );
}
