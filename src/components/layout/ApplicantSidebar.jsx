const DISPLAY_STEP_LABELS = {
  identity: "Welcome",
  contact: "Who is applying",
  passport: "Common info",
  financials: "Travel & finance",
  visitPlans: "UK visit plans",
  travelHistory: "Travel history",
  character: "Review & background",
};

function VisaBuilderMark() {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(22,230,214,0.12)] ring-1 ring-inset ring-[rgba(255,255,255,0.08)]">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="4" y="6" width="14" height="2.4" rx="1.2" fill="#22D3C5" />
        <rect x="4" y="12.2" width="10" height="2.4" rx="1.2" fill="#22D3C5" />
        <rect x="4" y="18.4" width="12" height="2.4" rx="1.2" fill="#22D3C5" />
        <path
          d="M19.5 18.5l2.3 2.3 4-5"
          stroke="#79F7D4"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function ApplicantSidebar({
  applicants,
  selectedApplicantId,
  onSelectApplicant,
  onStartAddApplicant,
  isAddingApplicant,
  applicantDraft,
  onApplicantDraftChange,
  onSubmitApplicant,
  onCancelAddApplicant,
  getCompletion,
  steps,
  activeSectionKey,
  getStepCompletion,
}) {
  const roleOptions = [
    "Primary applicant",
    "Spouse",
    "First Child",
    "Second Child",
    "Third Child",
    "Father",
    "Mother",
    "Other",
  ];

  const completion = applicants.length
    ? Math.max(...applicants.map((applicant) => getCompletion(applicant.formData)))
    : 0;

  return (
    <aside className="guided-sidebar overflow-hidden rounded-[2rem] px-5 py-6 text-white shadow-[0_40px_120px_rgba(12,16,46,0.35)]">
      <div className="flex items-start gap-4">
        <VisaBuilderMark />
        <div>
          <p className="text-lg font-semibold leading-tight text-white">UK Visa Profile Builder</p>
          <p className="mt-1 text-sm text-white/72">Powered by your consultant</p>
        </div>
      </div>

      <div className="mt-10">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#24d8ca]">Client intake</p>
        <h2 className="mt-4 max-w-[10ch] text-[3rem] font-semibold leading-[0.94] tracking-[-0.05em] text-white">
          We&apos;ll ask only what your UK visa needs.
        </h2>
        <p className="mt-5 max-w-sm text-base leading-8 text-white/70">
          This guided intake collects the right evidence for the UK application and keeps each
          applicant&apos;s profile organised for your consultant.
        </p>
      </div>

      <div className="mt-8 rounded-[1.5rem] border border-white/12 bg-white/8 p-4 backdrop-blur-sm">
        <div className="flex items-center justify-between text-sm text-white/80">
          <span>Progress</span>
          <span className="font-semibold text-white">{completion}%</span>
        </div>
        <div className="mt-4 h-2.5 rounded-full bg-white/12">
          <div
            className="h-2.5 rounded-full bg-gradient-to-r from-[#1dd8cb] to-[#2d6fff] transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-white/62">Guided questions adapt to each applicant.</p>
      </div>

      <div className="mt-8 space-y-1.5">
        {steps.map((step) => {
          const active = step.key === activeSectionKey;
          const stepCompletion = getStepCompletion(step.key);

          return (
            <button
              key={step.key}
              type="button"
              onClick={() => onSelectApplicant(selectedApplicantId, step.key)}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                active ? "bg-transparent text-white" : "text-white/82 hover:bg-white/6 hover:text-white"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  active ? "bg-[#63ead8]" : stepCompletion >= 100 ? "bg-[#7cf5d5]" : "bg-transparent"
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="truncate text-[15px] font-semibold">
                    {DISPLAY_STEP_LABELS[step.key] ?? step.label}
                  </span>
                  <span className="text-xs font-semibold text-white/66">{stepCompletion}%</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/6 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/48">
              Applicants
            </p>
            <p className="mt-1 text-sm text-white/74">Manage everyone travelling under this case.</p>
          </div>
          <button
            type="button"
            className="rounded-full border border-white/12 bg-white/10 px-3 py-2 text-xs font-semibold text-white"
            onClick={onStartAddApplicant}
          >
            Add person
          </button>
        </div>

        {isAddingApplicant ? (
          <div className="mt-4 rounded-[1.25rem] border border-white/10 bg-[#1d2351] p-4">
            <p className="text-sm font-semibold text-white">New applicant</p>
            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-white/46">
                  Full name
                </label>
                <input
                  value={applicantDraft.name}
                  onChange={(event) => onApplicantDraftChange("name", event.target.value)}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-white/46">
                  Relationship
                </label>
                <select
                  value={applicantDraft.role}
                  onChange={(event) => onApplicantDraftChange("role", event.target.value)}
                >
                  {roleOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-full bg-white px-3 py-2.5 text-sm font-semibold text-[#1f2554]"
                  onClick={onSubmitApplicant}
                >
                  Add
                </button>
                <button
                  type="button"
                  className="rounded-full border border-white/12 px-3 py-2.5 text-sm font-semibold text-white/72"
                  onClick={onCancelAddApplicant}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-4 space-y-2.5">
          {applicants.map((applicant, index) => {
            const active = applicant.id === selectedApplicantId;
            const applicantCompletion = getCompletion(applicant.formData);

            return (
              <button
                key={applicant.id}
                type="button"
                onClick={() => onSelectApplicant(applicant.id)}
                className={`flex w-full items-center gap-3 rounded-[1.2rem] border px-3.5 py-3 text-left transition ${
                  active
                    ? "border-white/18 bg-white/14"
                    : "border-white/8 bg-white/4 hover:bg-white/8"
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-xs font-bold text-white">
                  {applicant.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase() || `A${index + 1}`}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-white">{applicant.name}</p>
                    <span className="text-xs text-white/60">{applicantCompletion}%</span>
                  </div>
                  <p className="mt-0.5 text-xs text-white/54">{applicant.role}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
