import { z } from 'zod';
import { APPLICATION_STATUSES, PRIORITIES, WORK_MODES } from '../models/Application.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Job URL must be a valid http:// or https:// URL' }
  )
  .optional()
  .or(z.literal(''));

const optionalDeadlineSchema = z
  .union([z.string().datetime({ offset: true }), z.string().min(1), z.date(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === '') return null;
    const d = val instanceof Date ? val : new Date(val);
    if (Number.isNaN(d.getTime())) {
      throw new Error('Invalid deadline date');
    }
    return d;
  });

const tagsSchema = z
  .union([z.array(z.string().trim().min(1).max(32)), z.string()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    const arr = Array.isArray(val) ? val : val.split(',');
    return [...new Set(arr.map((t) => t.trim()).filter(Boolean))].slice(0, 12);
  });

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Please provide a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please provide a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(120),
  role: z.string().trim().min(1, 'Role is required').max(160),
  status: z.enum(APPLICATION_STATUSES).optional().default('Applied'),
  workMode: z.enum(WORK_MODES).optional().default('Remote'),
  location: z.string().trim().max(120).optional().default(''),
  salaryRange: z.string().trim().max(80).optional().default(''),
  jobUrl: optionalUrlSchema.default(''),
  priority: z.enum(PRIORITIES).optional().default('Medium'),
  tags: tagsSchema.default([]),
  deadline: optionalDeadlineSchema.default(null),
  notes: z.string().max(15000).optional().default(''),
  position: z.number().int().min(0).optional(),
});

export const updateApplicationSchema = z
  .object({
    company: z.string().trim().min(1, 'Company cannot be empty').max(120).optional(),
    role: z.string().trim().min(1, 'Role cannot be empty').max(160).optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
    workMode: z.enum(WORK_MODES).optional(),
    location: z.string().trim().max(120).optional(),
    salaryRange: z.string().trim().max(80).optional(),
    jobUrl: optionalUrlSchema,
    priority: z.enum(PRIORITIES).optional(),
    tags: tagsSchema,
    deadline: optionalDeadlineSchema,
    notes: z.string().max(15000).optional(),
    position: z.number().int().min(0).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  });

export const updateStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
  position: z.number().int().min(0).optional(),
  order: z.number().int().min(0).optional(),
});

export const applicationQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  priority: z.enum(PRIORITIES).optional().or(z.literal('')),
  workMode: z.enum(WORK_MODES).optional().or(z.literal('')),
  dueSoon: z.enum(['true', 'false']).optional(),
});

/**
 * Helper to validate request body or query with Zod and return formatted 400 errors.
 */
export function validateRequest(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return res.status(400).json({
        message: details[0]?.message || 'Validation failed',
        errors: details,
      });
    }
    req[source] = result.data;
    return next();
  };
}
