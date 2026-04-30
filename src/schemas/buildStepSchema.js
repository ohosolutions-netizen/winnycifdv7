import { z } from "zod";
import { getValue, isEmptyValue, isVisible } from "../lib/utils";

function addIssue(ctx, path, message) {
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    path: path.split("."),
    message,
  });
}

function validateComposite(field, value, ctx) {
  const requiredKeys = field.requiredKeys ?? [];
  requiredKeys.forEach((key) => {
    if (isEmptyValue(value?.[key])) {
      addIssue(ctx, `${field.name}.${key}`, `${field.displayName ?? field.label} is required`);
    }
  });
}

function validateField(field, rootValues, ctx, prefix = "", scopeValues = rootValues) {
  if (!isVisible(field, scopeValues, rootValues) || field.disabled) return;

  const path = prefix ? `${prefix}.${field.name}` : field.name;
  const value = getValue(rootValues, path);
  const isRequired =
    typeof field.required === "function" ? field.required(scopeValues, rootValues) : field.required;

  if (field.type === "array") {
    const rows = Array.isArray(value) ? value : [];

    if (isRequired && rows.length === 0) {
      addIssue(ctx, path, `${field.displayName ?? field.label} requires at least one entry`);
    }

    rows.forEach((row, index) => {
      field.itemFields.forEach((itemField) => {
        validateField(itemField, rootValues, ctx, `${path}.${index}`, row);
      });
    });
    return;
  }

  if (field.type === "address" || field.type === "name") {
    if (isRequired) {
      validateComposite(field, value, ctx);
    }
    return;
  }

  if (isRequired && isEmptyValue(value)) {
    addIssue(ctx, path, `${field.displayName ?? field.label} is required`);
    return;
  }

  if (isEmptyValue(value)) return;

  if (field.type === "email" && !z.string().email().safeParse(value).success) {
    addIssue(ctx, path, "Enter a valid email address");
  }

  if (field.type === "number" && Number.isNaN(Number(value))) {
    addIssue(ctx, path, "Enter a valid number");
  }
}

export function buildStepSchema(stepConfig) {
  return z.object({}).passthrough().superRefine((values, ctx) => {
    stepConfig.sections.forEach((section) => {
      if (section.enabled === false) return;
      section.fields.forEach((field) => validateField(field, values, ctx));
    });
  });
}
