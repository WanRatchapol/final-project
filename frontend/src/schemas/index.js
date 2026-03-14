import { z } from 'zod';

/**
 * Function 6.3: Zod Schemas — Validation layer for all forms
 * Function 6.5: Dynamic schemas generate field definitions from JSON config
 */

// ----- Auth Schemas -----
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(50),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ----- Trip Schema -----
export const tripSchema = z
  .object({
    name: z.string().min(3, 'Name must be at least 3 characters').max(100),
    description: z.string().max(500).optional().default(''),
    destination: z.string().min(2, 'Destination is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    baseCurrency: z.string().length(3, 'Currency must be a 3-letter code').default('THB'),
    status: z.enum(['planning', 'active', 'completed']).default('planning'),
    tags: z.array(z.string()).optional().default([]),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  });

// ----- Expense Step 1 Schema -----
export const expenseStep1Schema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(100),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, 'Must be a positive number'),
  currency: z.string().length(3, 'Invalid currency code').default('THB'),
  category: z.enum(['food', 'transport', 'accommodation', 'activity', 'shopping', 'other']),
  date: z.string().min(1, 'Date is required'),
  paidBy: z.string().min(1, 'Please select who paid'),
  notes: z.string().max(300).optional().default(''),
  tags: z.array(z.string()).optional().default([]),
});

// ----- Expense Step 2 Schema (dynamic — splits) -----
export const expenseStep2Schema = z.object({
  splitType: z.enum(['equal', 'exact', 'percentage']),
  splits: z
    .array(
      z.object({
        user: z.string().min(1),
        share: z.number().min(0, 'Share must be >= 0'),
        percentage: z.number().min(0).max(100).nullable().optional(),
        settled: z.boolean().optional().default(false),
      })
    )
    .min(1, 'At least one split is required'),
});

/**
 * Function 6.5: Dynamic Zod Schema Generator
 * Generates a Zod schema from a JSON field configuration.
 * Used by DynamicForm component to auto-generate validated forms.
 *
 * @param {Array} fieldConfig - Array of field definition objects
 * @returns {z.ZodObject} Generated Zod schema
 */
export const generateDynamicSchema = (fieldConfig) => {
  const shape = {};

  fieldConfig.forEach((field) => {
    let validator;

    switch (field.type) {
      case 'text':
      case 'textarea':
        validator = z.string();
        if (field.required) validator = validator.min(1, `${field.label} is required`);
        if (field.minLength) validator = validator.min(field.minLength, `Min ${field.minLength} chars`);
        if (field.maxLength) validator = validator.max(field.maxLength, `Max ${field.maxLength} chars`);
        break;

      case 'email':
        validator = z.string().email('Invalid email address');
        break;

      case 'number':
        validator = z
          .string()
          .refine((v) => !isNaN(parseFloat(v)), 'Must be a number')
          .transform(Number);
        if (field.min !== undefined)
          validator = validator.refine((v) => v >= field.min, `Must be >= ${field.min}`);
        break;

      case 'select':
        validator = z.enum(field.options.map((o) => o.value));
        break;

      case 'date':
        validator = z.string().min(1, `${field.label} is required`);
        break;

      case 'switch':
      case 'checkbox':
        validator = z.boolean().default(false);
        break;

      default:
        validator = z.string();
    }

    if (!field.required && field.type !== 'switch' && field.type !== 'checkbox') {
      validator = validator.optional();
    }

    shape[field.name] = validator;
  });

  return z.object(shape);
};
