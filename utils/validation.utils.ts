type ValidationRule = {
  field: string;
  value: unknown;
  required?: boolean;
  message?: string;
  validator?: (value: any) => boolean;
  validatorMessage?: string;
};

export const validateFields = (rules: ValidationRule[]) => {
  const errors: string[] = [];

  for (const rule of rules) {
    const value = rule.value;

    // Required validation
    if (
      rule.required &&
      (value === undefined ||
        value === null ||
        (typeof value === "string" && !value.trim()))
    ) {
      errors.push(rule.message || `${rule.field} is required`);
      continue;
    }

    // Custom validation
    if (
      value !== undefined &&
      value !== null &&
      rule.validator &&
      !rule.validator(value)
    ) {
      errors.push(rule.validatorMessage || `${rule.field} is invalid`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};