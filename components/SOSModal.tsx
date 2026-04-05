"use client";

import { useCallback, useState } from "react";

export function SOSModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const simulate = useCallback((action: string) => {
    setFeedback(`${action} (demo — no real call or SMS sent)`);
    setTimeout(() => setFeedback(null), 3500);
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-float">
        <h2
          id="sos-title"
          className="text-xl font-bold tracking-tight text-red-600"
        >
          Emergency help
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          MVP simulation only. In a real emergency, contact local emergency services.
        </p>
        <div className="mt-5 flex flex-col gap-3">
          <button
            type="button"
            className="rounded-2xl bg-red-600 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            onClick={() =>
              simulate("Location would be shared with trusted contacts.")
            }
          >
            Share live location
            <span className="mt-0.5 block text-xs font-normal opacity-90">
              Simulated share — configure contacts in a full build
            </span>
          </button>
          <button
            type="button"
            className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-semibold text-gray-900 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
            onClick={() =>
              simulate("Dialer would open to your emergency contact.")
            }
          >
            Call emergency contact
            <span className="mt-0.5 block text-xs font-normal text-gray-500">
              Demo UI only
            </span>
          </button>
          <button
            type="button"
            className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-semibold text-gray-900 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
            onClick={() =>
              simulate("Silent alert would be sent to your safety circle.")
            }
          >
            Send alert
            <span className="mt-0.5 block text-xs font-normal text-gray-500">
              Demo UI only
            </span>
          </button>
        </div>
        {feedback && (
          <p className="mt-4 rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900 ring-1 ring-emerald-100">
            {feedback}
          </p>
        )}
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Close
        </button>
      </div>
    </div>
  );
}
