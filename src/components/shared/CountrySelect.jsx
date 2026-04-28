import { COUNTRIES } from "../../lib/countries";

export default function CountrySelect({ field, error, label }) {
  return (
    <div className="space-y-2">
      <label htmlFor={field.name}>{label ?? field.label}</label>
      <select id={field.name} {...field}>
        <option value="">Select a country</option>
        {COUNTRIES.map((country) => (
          <option key={country} value={country}>
            {country}
          </option>
        ))}
      </select>
      {error ? <p className="text-sm text-rose-600">{error.message}</p> : null}
    </div>
  );
}
