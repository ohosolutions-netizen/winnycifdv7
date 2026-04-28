export default function SectionTabs({ steps, activeSectionKey, onSelect, getStepCompletion }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-panel">
      <div className="flex gap-2 overflow-x-auto">
        {steps.map((step) => {
          const active = step.key === activeSectionKey;
          const completion = getStepCompletion(step.key);
          const needsAttention = completion < 100;

          return (
            <button
              key={step.key}
              type="button"
              onClick={() => onSelect(step.key)}
              className={`whitespace-nowrap rounded-lg border px-4 py-2 text-left text-sm font-semibold transition ${
                active
                  ? "border-sky-600 bg-sky-600 text-white shadow-sm"
                  : needsAttention
                    ? "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100"
                    : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <span>{step.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : needsAttention
                        ? "bg-amber-200 text-amber-900"
                        : "bg-white text-slate-600"
                  }`}
                >
                  {completion}%
                </span>
              </div>
              <div
                className={`mt-2 h-1.5 rounded-full ${
                  active ? "bg-white/20" : "bg-white/80"
                }`}
              >
                <div
                  className={`h-1.5 rounded-full ${
                    active
                      ? "bg-white"
                      : needsAttention
                        ? "bg-amber-500"
                        : "bg-sky-500"
                  }`}
                  style={{ width: `${completion}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
