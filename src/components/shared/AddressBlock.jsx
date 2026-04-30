import CountrySelect from "./CountrySelect";

export default function AddressBlock({ baseName, label, register, errors, subfields = [], options }) {
  const visibleSubfields = subfields.filter((field) => !field.is_hidden);
  const textSubfields = visibleSubfields.filter((field) => field.link_name !== "country");
  const countrySubfield = visibleSubfields.find((field) => field.link_name === "country");

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
      <p className="mb-4 text-sm font-semibold text-ink">{label}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {textSubfields.map((field) => {
          const registration = register(`${baseName}.${field.link_name}`);
          const error = errors?.[field.link_name];
          const spanFull =
            field.link_name === "address_line_2" ||
            field.display_name === "Address Line 2" ||
            field.display_name === "Area / Landmark";

          return (
            <div key={field.link_name} className={spanFull ? "md:col-span-2" : ""}>
              <label htmlFor={registration.name}>{field.display_name}</label>
              <input id={registration.name} {...registration} />
              {error ? <p className="mt-2 text-sm text-rose-600">{error.message}</p> : null}
            </div>
          );
        })}
        {countrySubfield ? (
          <div className="md:col-span-2">
            <CountrySelect
              field={register(`${baseName}.${countrySubfield.link_name}`)}
              label={countrySubfield.display_name}
              error={errors?.[countrySubfield.link_name]}
              options={options}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
