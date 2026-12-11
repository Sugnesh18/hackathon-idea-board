import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export type ActionResult<T = undefined> =
  | { success: true; data?: T; error?: undefined }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
      data?: undefined;
    };

export class AppError extends Error {}
export class ConflictError extends AppError {} // retryable CAS failure

export const ok = <T = undefined>(data?: T): ActionResult<T> => ({
  success: true,
  data,
});

export const fail = (
  error: string,
  fieldErrors?: Record<string, string[] | undefined>
): ActionResult<never> => ({
  success: false,
  error,
  fieldErrors,
});

export function toFailure(e: unknown): ActionResult<never> {
  if (e instanceof ZodError) {
    return fail('Please fix the highlighted fields.', e.flatten().fieldErrors);
  }
  if (e instanceof AppError) return fail(e.message);
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return fail('That already exists.');
    if (e.code === 'P2025' || e.code === 'P2003') {
      return fail('That item no longer exists.');
    }
  }
  console.error('[action-error]', e);
  return fail('Something went wrong. Please try again.');
}
