import { Controller, useFormContext, useWatch } from "react-hook-form";
import { isVisible } from "../../lib/utils";
import AddressBlock from "./AddressBlock";
import CountrySelect from "./CountrySelect";
import DatePicker from "./DatePicker";
import PhoneInput from "./PhoneInput";
import SubformArray from "./SubformArray";

function ErrorText({ error }) {
  if (!error) return null;
  return <p className="mt-2 text-sm text-rose-500">{error.message}</p>;
}

function getLabel(fieldConfig) {
  return fieldConfig.displayName ?? fieldConfig.label;
}

function CheckboxGroup({ field, options, error }) {
  return (
    <div className="space-y-3">
      {options.map((option) => {
        const checked = field.value?.includes(option) ?? false;
        return (
          <label
            key={option}
            className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-sm transition ${
              checked
                ? "border-[#93aefb] bg-[#f6f9ff] text-ink shadow-[0_10px_24px_rgba(43,102,246,0.08)]"
                : "border-[#e6eaf5] bg-white"
            }`}
          >
            <span className="pr-4 font-medium">{option}</span>
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => {
                const next = new Set(field.value ?? []);
                if (event.target.checked) next.add(option);
                else next.delete(option);
                field.onChange(Array.from(next));
              }}
            />
          </label>
        );
      })}
      <ErrorText error={error} />
    </div>
  );
}

function RadioGroup({ field, options, error }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {options.map((option) => (
        <label
          key={option}
          className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-sm transition ${
            field.value === option
              ? "border-[#93aefb] bg-[#f6f9ff] text-ink shadow-[0_10px_24px_rgba(43,102,246,0.08)]"
              : "border-[#e6eaf5] bg-white"
          }`}
        >
          <span className="pr-4 font-medium">{option}</span>
          <input type="radio" checked={field.value === option} onChange={() => field.onChange(option)} />
        </label>
      ))}
      <div className="md:col-span-2">
        <ErrorText error={error} />
      </div>
    </div>
  );
}

function NameBlock({ baseName, label, register, errors, subfields = [] }) {
  const visibleSubfields = subfields.filter((subfield) => !subfield.is_hidden);

  return (
    <div className="rounded-[1.5rem] border border-[#e7ebf5] bg-[#fbfcff] p-5">
      <p className="mb-4 text-sm font-semibold text-ink">{label}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {visibleSubfields.map((subfield) => {
          const registration = register(`${baseName}.${subfield.link_name}`);
          return (
            <div key={subfield.link_name}>
              <label htmlFor={registration.name}>{subfield.display_name}</label>
              <input id={registration.name} {...registration} />
              <ErrorText error={errors?.[subfield.link_name]} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BooleanField({ fieldConfig, control, error }) {
  const label = getLabel(fieldConfig);

  return (
    <div className="space-y-2">
      <Controller
        control={control}
        name={fieldConfig.name}
        render={({ field }) => (
          <label className="flex items-center gap-3 rounded-2xl border border-[#e7ebf5] bg-white px-4 py-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(field.value)}
              onChange={(event) => field.onChange(event.target.checked)}
            />
            <span>{label}</span>
          </label>
        )}
      />
      <ErrorText error={error} />
    </div>
  );
}

function InfoField({ fieldConfig }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#dce4f3] bg-[#f8fbff] px-4 py-3 text-sm text-slate-600">
      {fieldConfig.html ? (
        <div dangerouslySetInnerHTML={{ __html: fieldConfig.html }} />
      ) : (
        <p>{getLabel(fieldConfig)}</p>
      )}
    </div>
  );
}

export default function FormField({ fieldConfig, errors, parentValues, rootValues }) {
  const { register, control } = useFormContext();
  const values = useWatch({ control });
  const currentValues = parentValues ?? values;
  const allValues = rootValues ?? values;
  const label = getLabel(fieldConfig);

  if (!isVisible(fieldConfig, currentValues, allValues) || fieldConfig.enabled === false) {
    return null;
  }

  const error = fieldConfig.name.split(".").reduce((acc, key) => acc?.[key], errors);

  if (fieldConfig.type === "array") {
    return <SubformArray fieldConfig={fieldConfig} error={error} values={allValues} />;
  }

  if (fieldConfig.type === "address") {
    return (
      <AddressBlock
        baseName={fieldConfig.name}
        label={label}
        register={register}
        errors={error}
        subfields={fieldConfig.subfields}
        options={fieldConfig.options}
      />
    );
  }

  if (fieldConfig.type === "name") {
    return (
      <NameBlock
        baseName={fieldConfig.name}
        label={label}
        register={register}
        errors={error}
        subfields={fieldConfig.subfields}
      />
    );
  }

  if (fieldConfig.type === "country") {
    return (
      <CountrySelect
        field={register(fieldConfig.name)}
        label={label}
        error={error}
        options={fieldConfig.options}
      />
    );
  }

  if (fieldConfig.type === "date") {
    return <DatePicker label={label} error={error} registration={register(fieldConfig.name)} />;
  }

  if (fieldConfig.type === "phone") {
    return (
      <PhoneInput
        label={label}
        error={error}
        registration={register(fieldConfig.name)}
        hint={fieldConfig.description}
      />
    );
  }

  if (fieldConfig.type === "radio") {
    return (
      <div className="space-y-2">
        <p className="text-sm font-semibold text-[#262a53]">{label}</p>
        {fieldConfig.description ? <p className="text-xs text-slate-500">{fieldConfig.description}</p> : null}
        <Controller
          control={control}
          name={fieldConfig.name}
          render={({ field }) => <RadioGroup field={field} options={fieldConfig.options} error={error} />}
        />
      </div>
    );
  }

  if (fieldConfig.type === "checkbox") {
    return (
      <div className="space-y-2">
        <p className="text-sm font-semibold text-[#262a53]">{label}</p>
        {fieldConfig.description ? <p className="text-xs text-slate-500">{fieldConfig.description}</p> : null}
        <Controller
          control={control}
          name={fieldConfig.name}
          render={({ field }) => <CheckboxGroup field={field} options={fieldConfig.options} error={error} />}
        />
      </div>
    );
  }

  if (fieldConfig.type === "boolean") {
    return <BooleanField fieldConfig={fieldConfig} control={control} error={error} />;
  }

  if (fieldConfig.type === "info") {
    return <InfoField fieldConfig={fieldConfig} />;
  }

  const registration = register(fieldConfig.name, fieldConfig.type === "number" ? { valueAsNumber: true } : {});

  return (
    <div className="space-y-2">
      <label htmlFor={registration.name} className="text-sm font-semibold text-[#262a53]">
        {label}
      </label>
      {fieldConfig.description ? <p className="text-xs text-slate-500">{fieldConfig.description}</p> : null}
      {fieldConfig.type === "select" ? (
        <select id={registration.name} {...registration}>
          <option value="">Select an option</option>
          {fieldConfig.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : fieldConfig.type === "textarea" ? (
        <textarea id={registration.name} rows={4} {...registration} />
      ) : (
        <input
          id={registration.name}
          type={fieldConfig.type === "email" ? "email" : fieldConfig.type === "number" ? "number" : "text"}
          {...registration}
        />
      )}
      <ErrorText error={error} />
    </div>
  );
}
