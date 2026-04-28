import { Controller, useFormContext, useWatch } from "react-hook-form";
import { isVisible } from "../../lib/utils";
import AddressBlock from "./AddressBlock";
import CountrySelect from "./CountrySelect";
import DatePicker from "./DatePicker";
import PhoneInput from "./PhoneInput";
import SubformArray from "./SubformArray";

function ErrorText({ error }) {
  if (!error) return null;
  return <p className="mt-2 text-sm text-rose-600">{error.message}</p>;
}

function CheckboxGroup({ field, options, error }) {
  return (
    <div className="space-y-3">
      {options.map((option) => {
        const checked = field.value?.includes(option) ?? false;
        return (
          <label
            key={option}
            className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-5 py-4 text-sm transition ${
              checked ? "border-sky-500 bg-sky-50 text-ink" : "border-slate-200 bg-white"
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
          className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-5 py-4 text-sm transition ${
            field.value === option
              ? "border-sky-500 bg-sky-50 text-ink"
              : "border-slate-200 bg-white"
          }`}
        >
          <span className="pr-4 font-medium">{option}</span>
          <input
            type="radio"
            checked={field.value === option}
            onChange={() => field.onChange(option)}
          />
        </label>
      ))}
      <div className="md:col-span-2">
        <ErrorText error={error} />
      </div>
    </div>
  );
}

function NameBlock({ baseName, label, register, errors }) {
  const first = register(`${baseName}.firstName`);
  const last = register(`${baseName}.lastName`);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
      <p className="mb-4 text-sm font-semibold text-ink">{label}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor={first.name}>First Name / Surname / Family Name</label>
          <input id={first.name} {...first} />
          <ErrorText error={errors?.firstName} />
        </div>
        <div>
          <label htmlFor={last.name}>Last Name / Given Name</label>
          <input id={last.name} {...last} />
          <ErrorText error={errors?.lastName} />
        </div>
      </div>
    </div>
  );
}

function CurrencyAmountBlock({ baseName, label, register, errors }) {
  const currency = register(`${baseName}.currency`);
  const amount = register(`${baseName}.amount`, { valueAsNumber: true });

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <div>
          <select {...currency}>
            <option value="">Currency</option>
            <option value="INR">INR</option>
            <option value="GBP">GBP</option>
          </select>
          <ErrorText error={errors?.currency} />
        </div>
        <div>
          <input type="number" placeholder="Amount" {...amount} />
          <ErrorText error={errors?.amount} />
        </div>
      </div>
    </div>
  );
}

function DurationBlock({ baseName, label, register, errors }) {
  const value = register(`${baseName}.value`, { valueAsNumber: true });
  const unit = register(`${baseName}.unit`);

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className="grid gap-4 md:grid-cols-[1fr_220px]">
        <div>
          <input type="number" placeholder="Duration value" {...value} />
          <ErrorText error={errors?.value} />
        </div>
        <div>
          <select {...unit}>
            <option value="">Select unit</option>
            <option value="Days">Days</option>
            <option value="Weeks">Weeks</option>
            <option value="Months">Months</option>
            <option value="Years">Years</option>
          </select>
          <ErrorText error={errors?.unit} />
        </div>
      </div>
    </div>
  );
}

export default function FormField({ fieldConfig, errors, parentValues }) {
  const { register, control } = useFormContext();
  const values = useWatch({ control });
  const currentValues = parentValues ?? values;

  if (!isVisible(fieldConfig, currentValues) || fieldConfig.enabled === false) {
    return null;
  }

  const error = fieldConfig.name
    .split(".")
    .reduce((acc, key) => acc?.[key], errors);

  if (fieldConfig.type === "array") {
    return <SubformArray fieldConfig={fieldConfig} error={error} values={values} />;
  }

  if (fieldConfig.type === "address") {
    return <AddressBlock baseName={fieldConfig.name} label={fieldConfig.label} register={register} errors={error} />;
  }

  if (fieldConfig.type === "name") {
    return <NameBlock baseName={fieldConfig.name} label={fieldConfig.label} register={register} errors={error} />;
  }

  if (fieldConfig.type === "currencyAmount") {
    return (
      <CurrencyAmountBlock
        baseName={fieldConfig.name}
        label={fieldConfig.label}
        register={register}
        errors={error}
      />
    );
  }

  if (fieldConfig.type === "duration") {
    return <DurationBlock baseName={fieldConfig.name} label={fieldConfig.label} register={register} errors={error} />;
  }

  if (fieldConfig.type === "country") {
    return <CountrySelect field={register(fieldConfig.name)} label={fieldConfig.label} error={error} />;
  }

  if (fieldConfig.type === "date") {
    return <DatePicker label={fieldConfig.label} error={error} registration={register(fieldConfig.name)} />;
  }

  if (fieldConfig.type === "phone") {
    return <PhoneInput label={fieldConfig.label} error={error} registration={register(fieldConfig.name)} />;
  }

  if (fieldConfig.type === "radio") {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-700">{fieldConfig.label}</p>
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
        <p className="text-sm font-medium text-slate-700">{fieldConfig.label}</p>
        <Controller
          control={control}
          name={fieldConfig.name}
          render={({ field }) => <CheckboxGroup field={field} options={fieldConfig.options} error={error} />}
        />
      </div>
    );
  }

  const registration = register(fieldConfig.name, fieldConfig.type === "number" ? { valueAsNumber: true } : {});

  return (
    <div className="space-y-2">
      <label htmlFor={registration.name}>{fieldConfig.label}</label>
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
