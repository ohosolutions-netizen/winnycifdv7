export function getValue(object, path) {
  if (!path) return undefined;
  return path.split(".").reduce((acc, key) => acc?.[key], object);
}

export function setValue(object, path, value) {
  const keys = path.split(".");
  const clone = structuredClone(object ?? {});
  let current = clone;

  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      current[key] = value;
      return;
    }

    if (!current[key] || typeof current[key] !== "object") {
      current[key] = {};
    }

    current = current[key];
  });

  return clone;
}

export function isVisible(field, values, rootValues = values) {
  return field.visibleWhen ? field.visibleWhen(values, rootValues) : true;
}

export function isEmptyValue(value) {
  if (Array.isArray(value)) return value.length === 0;
  if (value && typeof value === "object") {
    return Object.values(value).every(isEmptyValue);
  }

  return value === undefined || value === null || value === "";
}
