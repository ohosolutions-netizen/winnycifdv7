import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import FormField from "./FormField";
import { isVisible } from "../../lib/utils";

function ArrayRow({ fieldConfig, index, item, allErrors }) {
  const { control } = useFormContext();
  const rootValues = useWatch({ control });
  const rowValues = useWatch({
    control,
    name: `${fieldConfig.name}.${index}`,
  });

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4">
      <div className="grid gap-5">
        {fieldConfig.itemFields.map((childField) => (
          <FormField
            key={`${fieldConfig.name}.${index}.${childField.name}`}
            fieldConfig={{ ...childField, name: `${fieldConfig.name}.${index}.${childField.name}` }}
            errors={allErrors}
            parentValues={rowValues}
            rootValues={rootValues}
          />
        ))}
      </div>
    </div>
  );
}

export default function SubformArray({ fieldConfig, error, values }) {
  const { control, formState } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: fieldConfig.name,
  });

  if (!isVisible(fieldConfig, values, values)) return null;

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink">{fieldConfig.label}</p>
          <p className="text-xs text-slate-500">Use Add row for repeatable entries.</p>
        </div>
        <button
          type="button"
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white"
          onClick={() => append({})}
        >
          Add row
        </button>
      </div>
      {fieldConfig.description ? <p className="text-xs text-slate-500">{fieldConfig.description}</p> : null}
      {error ? <p className="text-sm text-rose-600">{error.message}</p> : null}
      <div className="space-y-4">
        {fields.map((item, index) => (
          <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">Row {index + 1}</p>
              <button
                type="button"
                className="text-sm font-medium text-rose-600"
                onClick={() => remove(index)}
              >
                Remove
              </button>
            </div>
            <ArrayRow fieldConfig={fieldConfig} index={index} item={item} allErrors={formState.errors} />
          </div>
        ))}
      </div>
    </div>
  );
}
