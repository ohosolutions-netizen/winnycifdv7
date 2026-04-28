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

  return (
    <aside className="rounded-2xl border border-slate-200 bg-[#eef4ff] p-4 shadow-panel">
      <div className="rounded-xl bg-white/80 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Applicants</p>
        <h2 className="mt-2 text-xl font-semibold text-ink">Passenger list</h2>
        <p className="mt-1 text-sm text-slate-500">Manage CIF records for each family member.</p>
        <button
          type="button"
          className="mt-4 w-full rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white"
          onClick={onStartAddApplicant}
        >
          Add applicant
        </button>

        {isAddingApplicant ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-ink">New applicant</p>
            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Applicant name
                </label>
                <input
                  value={applicantDraft.name}
                  onChange={(event) => onApplicantDraftChange("name", event.target.value)}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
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
                  className="flex-1 rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white"
                  onClick={onSubmitApplicant}
                >
                  Add
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600"
                  onClick={onCancelAddApplicant}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        {applicants.map((applicant, index) => {
          const active = applicant.id === selectedApplicantId;
          const completion = getCompletion(applicant.formData);

          return (
            <button
              key={applicant.id}
              type="button"
              onClick={() => onSelectApplicant(applicant.id)}
              className={`w-full rounded-xl border p-4 text-left transition ${
                active
                  ? "border-sky-500 bg-white shadow-sm"
                  : "border-white/70 bg-white/60 hover:bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                  {applicant.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase() || `A${index + 1}`}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-ink">{applicant.name}</p>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                      {completion}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{applicant.role}</p>
                  <p className="mt-2 text-xs font-medium text-sky-700">
                    {completion >= 100 ? "CIF complete" : `CIF in progress`}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
