export default function DatePicker({ label, error, registration }) {
  return (
    <div className="space-y-2">
      <label htmlFor={registration.name}>{label}</label>
      <input id={registration.name} type="date" {...registration} />
      <p className="text-xs text-slate-500">Displayed in the CIF as `dd-MMM-yyyy`.</p>
      {error ? <p className="text-sm text-rose-600">{error.message}</p> : null}
    </div>
  );
}
