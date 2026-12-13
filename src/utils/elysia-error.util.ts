import { KitHttpError, NotFoundError } from "http-error-kit";
import { getStatusDescription } from "http-response-status-code";
import type { IKitElysiaErrorContext } from "../interfaces";
import { pathOf } from "./path.util";

const ELYSIA_CLIENT_CODES = new Set([
  "NOT_FOUND",
  "VALIDATION",
  "PARSE",
  "INVALID_COOKIE_SIGNATURE",
]);

interface IElysiaValidationIssue {
  path?: unknown;
  message?: unknown;
}

/**
 * The 4xx status of an `Error`, from its `status` (as Elysia's errors carry
 * it) or `statusCode`.
 *
 * @param {unknown} error - The thrown value.
 * @returns {number | undefined} The status, or `undefined`.
 */
const clientStatusOf = (error: unknown): number | undefined => {
  if (!(error instanceof Error)) {
    return undefined;
  }
  const { status, statusCode } = error as Error & {
    status?: unknown;
    statusCode?: unknown;
  };
  for (const value of [status, statusCode]) {
    if (
      typeof value === "number" &&
      Number.isInteger(value) &&
      value >= 400 &&
      value <= 499
    ) {
      return value;
    }
  }
  return undefined;
};

/**
 * Whether the error is one Elysia answers with a 4xx status itself: an
 * unknown route, a validation or parse error, an invalid cookie signature, or
 * any error with a 4xx `status`.
 *
 * @param {IKitElysiaErrorContext} ctx - The Elysia error context.
 * @returns {boolean} `true` for Elysia's client errors.
 */
export const isElysiaClientError = (ctx: IKitElysiaErrorContext): boolean =>
  (typeof ctx.code === "string" && ELYSIA_CLIENT_CODES.has(ctx.code)) ||
  clientStatusOf(ctx.error) !== undefined;

/**
 * Turns Elysia's own errors into kit errors that keep their status. An unknown
 * route becomes a `NotFoundError` with the path as `instance`. A validation
 * error lists its issues as `details.issues` (Problem Details
 * `invalidParams`), each with `path` (`body/name`) and `message`, never the
 * value or the schema. Other values are returned unchanged.
 *
 * @param {IKitElysiaErrorContext} ctx - The Elysia error context.
 * @returns {unknown} A kit error, or the thrown value.
 */
export const fromElysiaError = (ctx: IKitElysiaErrorContext): unknown => {
  const { code, error } = ctx;
  if (code === "NOT_FOUND") {
    return new NotFoundError(undefined, undefined, pathOf(ctx));
  }
  if (typeof code !== "string" || !ELYSIA_CLIENT_CODES.has(code)) {
    return error;
  }
  const status = clientStatusOf(error) ?? 400;
  const message = String(getStatusDescription(status) ?? "Client Error");
  const { all, type } = (error ?? {}) as { all?: unknown; type?: unknown };
  if (code === "VALIDATION" && Array.isArray(all)) {
    const on = typeof type === "string" ? type : "";
    return new KitHttpError(status, message, {
      issues: (all as IElysiaValidationIssue[]).map((issue) => ({
        path: `${on}${typeof issue.path === "string" ? issue.path : ""}`,
        message: issue.message,
      })),
    });
  }
  return new KitHttpError(status, message);
};
