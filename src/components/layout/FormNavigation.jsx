export default function FormNavigation({ isFirstStep, isLastStep, onBack }) {
  return (
    <div className="flex flex-col gap-3 rounded-[2rem] bg-white p-6 shadow-panel sm:flex-row sm:justify-between">
      <button
        type="button"
        className="rounded-full border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isFirstStep}
        onClick={onBack}
      >
        Back
      </button>
      <button
        type="submit"
        className="rounded-full bg-coral px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-coral/20"
      >
        {isLastStep ? "Submit" : "Next"}
      </button>
    </div>
  );
}
