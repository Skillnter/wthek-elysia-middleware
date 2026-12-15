import type { ISerializedKitError } from "http-error-kit";

/**
 * Builds the response `serializeKitError` describes: its status, headers,
 * content type (`application/problem+json` under Problem Details) and JSON
 * body.
 *
 * @param {ISerializedKitError} out - The serialized error.
 * @returns {Response} The response.
 */
export const toResponse = (out: ISerializedKitError): Response =>
  new Response(JSON.stringify(out.body), {
    status: out.status,
    headers: { ...out.headers, "Content-Type": out.contentType },
  });

/**
 * Elysia's default answer to an unexpected error, without the error's text.
 *
 * @returns {Response} A 500 with the text "Internal Server Error".
 */
export const maskedResponse = (): Response =>
  new Response("Internal Server Error", {
    status: 500,
    headers: { "Content-Type": "text/plain" },
  });
