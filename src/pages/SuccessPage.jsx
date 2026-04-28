import { Link } from "react-router-dom";
import { useCIFForm } from "../context/CIFFormContext";

export default function SuccessPage() {
  const { submittedPayload, resetForm } = useCIFForm();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl rounded-[2rem] bg-white p-8 shadow-panel">
        <p className="text-sm uppercase tracking-[0.24em] text-pine">Submission Complete</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">UK Visa CIF submitted successfully</h1>
        <p className="mt-4 text-sm text-slate-600">
          The 3-step CIF payload has been merged and logged. If `/api/submit-cif` exists, the app also posts the payload there.
        </p>

        <div className="mt-6 rounded-3xl bg-slate-950 p-4 text-xs text-slate-100">
          <pre className="overflow-auto whitespace-pre-wrap">
            {JSON.stringify(submittedPayload, null, 2)}
          </pre>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/"
            onClick={resetForm}
            className="rounded-full bg-ink px-6 py-3 text-center text-sm font-semibold text-white"
          >
            Start a new CIF
          </Link>
        </div>
      </div>
    </div>
  );
}
