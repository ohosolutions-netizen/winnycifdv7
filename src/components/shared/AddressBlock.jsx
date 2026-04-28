import CountrySelect from "./CountrySelect";

export default function AddressBlock({ baseName, label, register, errors }) {
  const fields = [
    { key: "line1", label: "Apartment / Building / Street" },
    { key: "line2", label: "Area / Landmark" },
    { key: "city", label: "City / District" },
    { key: "state", label: "State / Province" },
    { key: "postalCode", label: "Postal Code" },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
      <p className="mb-4 text-sm font-semibold text-ink">{label}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => {
          const registration = register(`${baseName}.${field.key}`);
          const error = errors?.[field.key];

          return (
            <div key={field.key} className={field.key === "line2" ? "md:col-span-2" : ""}>
              <label htmlFor={registration.name}>{field.label}</label>
              <input id={registration.name} {...registration} />
              {error ? <p className="mt-2 text-sm text-rose-600">{error.message}</p> : null}
            </div>
          );
        })}
        <div className="md:col-span-2">
          <CountrySelect
            field={register(`${baseName}.country`)}
            label="Country"
            error={errors?.country}
          />
        </div>
      </div>
    </div>
  );
}
