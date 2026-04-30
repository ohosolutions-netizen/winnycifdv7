export default function SectionTabs({ steps, activeSectionKey, onSelect, getStepCompletion }) {
  return (
    <div className="rounded-[1.75rem] border border-[rgba(28,39,94,0.08)] bg-white/86 px-3 py-3 shadow-[0_24px_60px_rgba(29,39,82,0.08)] backdrop-blur-sm">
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
              className={`whitespace-nowrap rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                active
                  ? "border-[#2b66f6] bg-[#2b66f6] text-white shadow-[0_20px_35px_rgba(43,102,246,0.25)]"
                  : needsAttention
                    ? "border-[#d9deef] bg-[#f7f9ff] text-[#2a2f57] hover:bg-[#eef3ff]"
                    : "border-[#e7ebf5] bg-[#fbfcff] text-[#646b8c] hover:bg-[#f4f7ff]"
              }`}
            >
              <div className="flex items-center gap-3">
                <span>{step.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : needsAttention
                        ? "bg-[#e7edff] text-[#2b4fd4]"
                        : "bg-white text-[#647091]"
                  }`}
                >
                  {completion}%
                </span>
              </div>
              <div
                className={`mt-2 h-1.5 rounded-full ${
                  active ? "bg-white/20" : "bg-[#e8ecf7]"
                }`}
              >
                <div
                  className={`h-1.5 rounded-full ${
                    active
                      ? "bg-white"
                      : needsAttention
                        ? "bg-[#93aefb]"
                        : "bg-[#22d3c5]"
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
