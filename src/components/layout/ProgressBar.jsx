export default function ProgressBar({ steps, currentStep }) {
  return (
    <div className="rounded-[2rem] bg-ink px-6 py-8 text-white shadow-panel">
      <p className="text-sm uppercase tracking-[0.24em] text-sky-200">
        Step {currentStep.index} / {steps.length}
      </p>
      <div className="mt-4 flex flex-col gap-5">
        <div>
          <h1 className="text-3xl font-semibold">{currentStep.title}</h1>
          <p className="mt-2 max-w-3xl text-sm text-sky-100">
            Step 1: Identity | Step 2: Contact | Step 3: Documents | Step 4: Financials | Step 5: Visit Plans | Step 6: Travel History | Step 7: Background
          </p>
        </div>
        <div className="grid gap-3 lg:grid-cols-7">
          {steps.map((step) => {
            const complete = step.index < currentStep.index;
            const active = step.index === currentStep.index;
            return (
              <div key={step.key} className="space-y-2">
                <div
                  className={`h-3 rounded-full transition ${
                    complete || active ? "bg-coral" : "bg-white/15"
                  }`}
                />
                <p className={`text-xs font-medium ${active ? "text-white" : "text-sky-200"}`}>
                  Step {step.index}: {step.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
