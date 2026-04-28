export default function PhoneInput({ label, error, registration, hint = "Include country code where applicable" }) {
  return (
    <div className="space-y-2">
      <label htmlFor={registration.name}>{label}</label>
      <input id={registration.name} type="tel" placeholder="+44 20 1234 5678" {...registration} />
      <p className="text-xs text-slate-500">{hint}</p>
      {error ? <p className="text-sm text-rose-600">{error.message}</p> : null}
    </div>
  );
}
