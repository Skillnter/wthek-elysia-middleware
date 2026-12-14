import { Elysia, t } from "elysia";
import {
  BadRequestError,
  KitHttpError,
  KitHttpErrorConfig,
  NotFoundError,
  UnauthorizedError,
} from "http-error-kit";
import { KitGeneralError } from "http-error-kit/generic";
import {
  KitElysiaErrorHandler,
  KitElysiaMiddleware,
  KitElysiaNotFoundHandler,
  type IKitElysiaMiddlewareOptions,
} from "../src";
import { fromElysiaError, pathOf } from "../src/utils";

let thrown: () => unknown = () => undefined;

const build = (
  options?: IKitElysiaMiddlewareOptions,
  { notFound = false } = {},
) => {
  const app = new Elysia();
  if (notFound) app.onError(KitElysiaNotFoundHandler());
  KitElysiaMiddleware(app, options);
  return app
    .onRequest(({ set }) => {
      set.headers["access-control-allow-origin"] = "*";
    })
    .get("/r", async () => {
      await Promise.resolve();
      return thrown();
    })
    .post("/v", ({ body }) => body, {
      body: t.Object({ name: t.String(), age: t.Number() }),
    })
    .post("/json", ({ body }) => body);
};

const call = async (
  app: { handle: (r: Request) => Promise<Response> },
  path = "/r",
  init?: RequestInit,
) => {
  const res = await app.handle(new Request(`http://localhost${path}`, init));
  const text = await res.text();
  return {
    status: res.status,
    type: res.headers.get("content-type") ?? "",
    headers: res.headers,
    text,
    json: () => JSON.parse(text),
  };
};

const postJson = (
  app: Parameters<typeof call>[0],
  path: string,
  body: string,
) =>
  call(app, path, {
    method: "POST",
    body,
    headers: { "content-type": "application/json" },
  });

afterEach(() => {
  KitHttpErrorConfig.resetFormatter();
  jest.restoreAllMocks();
  thrown = () => undefined;
});

describe("kit errors", () => {
  it("sends status and JSON body of a KitGeneralError", async () => {
    thrown = () => {
      throw new BadRequestError("Invalid email", { field: "email" });
    };
    const res = await call(build());
    expect(res.status).toBe(400);
    expect(res.type).toMatch(/^application\/json/);
    expect(res.json()).toEqual({
      statusCode: 400,
      message: "Invalid email",
      details: { field: "email" },
    });
  });

  it("sends a KitHttpError with its formatter output", async () => {
    thrown = () => {
      throw new KitHttpError(409, "Taken").setFormatter((s, m) => ({
        code: s,
        error: m,
      }));
    };
    const res = await call(build());
    expect(res.status).toBe(409);
    expect(res.json()).toEqual({ code: 409, error: "Taken" });
  });

  it("sends the error's headers and keeps headers set on the context", async () => {
    thrown = () => {
      throw new UnauthorizedError("Token expired").setHeader(
        "WWW-Authenticate",
        'Bearer realm="api"',
      );
    };
    const res = await call(build());
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toBe('Bearer realm="api"');
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });

  it("sends Problem Details as application/problem+json", async () => {
    KitHttpErrorConfig.useProblemDetails();
    thrown = () => {
      throw new NotFoundError("User 42 not found", { userId: "42" });
    };
    const res = await call(build());
    expect(res.status).toBe(404);
    expect(res.type).toMatch(/^application\/problem\+json/);
    expect(res.json()).toMatchObject({
      title: "Not Found",
      status: 404,
      detail: "User 42 not found",
      userId: "42",
    });
  });

  it("keeps a KitGeneralError created directly", async () => {
    thrown = () => {
      throw new KitGeneralError(422, "Unprocessable");
    };
    const res = await call(build());
    expect(res.status).toBe(422);
    expect(res.json()).toMatchObject({ message: "Unprocessable" });
  });

  it("works with .onError(KitElysiaErrorHandler())", async () => {
    const app = new Elysia().onError(KitElysiaErrorHandler()).get("/r", () => {
      throw new BadRequestError();
    });
    expect((await call(app)).status).toBe(400);
  });
});

describe("unknown errors without handleUnknownErrors", () => {
  it.each([
    ["an Error", () => new Error("SECRET")],
    ["a string", () => "SECRET"],
    ["an object", () => ({ status: 418, message: "SECRET" })],
  ])("answer %s with a masked 500", async (_n, make) => {
    thrown = () => {
      throw make();
    };
    const res = await call(build());
    expect(res.status).toBe(500);
    expect(res.text).toBe("Internal Server Error");
  });

  it("leave unknown routes to Elysia", async () => {
    const res = await call(build(), "/missing");
    expect(res.status).toBe(404);
    expect(res.text).toBe("NOT_FOUND");
  });

  it("leave validation errors to Elysia", async () => {
    const res = await postJson(build(), "/v", "{}");
    expect(res.status).toBe(422);
    expect(res.json()).toMatchObject({ type: "validation" });
  });

  it("leave parse errors to Elysia", async () => {
    const res = await postJson(build(), "/json", "{bad");
    expect(res.status).toBe(400);
  });

  it("leave other 4xx errors to Elysia", async () => {
    thrown = () => {
      throw Object.assign(new Error("Gone"), { status: 410 });
    };
    const res = await call(build());
    expect(res.status).toBe(410);
    expect(res.text).toBe("Gone");
  });
});

describe("unknown errors with handleUnknownErrors", () => {
  const on = { handleUnknownErrors: true };

  it.each([
    ["an Error", () => new Error("SECRET")],
    ["a string", () => "SECRET"],
    ["an object", () => ({ status: 418, message: "SECRET" })],
  ])("mask %s as a 500", async (_n, make) => {
    thrown = () => {
      throw make();
    };
    const res = await call(build(on));
    expect(res.status).toBe(500);
    expect(res.type).toMatch(/^application\/json/);
    expect(res.json()).toEqual({
      statusCode: 500,
      message: "Internal Server Error",
    });
  });

  it("are masked as Problem Details when that is on", async () => {
    KitHttpErrorConfig.useProblemDetails();
    thrown = () => {
      throw new Error("SECRET");
    };
    const res = await call(build(on));
    expect(res.status).toBe(500);
    expect(res.type).toMatch(/^application\/problem\+json/);
    expect(res.text).not.toContain("SECRET");
  });

  it("answer unknown routes with a kit 404 and the path as instance", async () => {
    KitHttpErrorConfig.useProblemDetails();
    const res = await call(build(on), "/missing?q=1");
    expect(res.status).toBe(404);
    expect(res.json()).toMatchObject({
      title: "Not Found",
      status: 404,
      instance: "/missing",
    });
  });

  it("list validation issues without values or schemas", async () => {
    const res = await postJson(build(on), "/v", JSON.stringify({ age: "x" }));
    expect(res.status).toBe(422);
    const body = res.json();
    expect(body.message).toBe("Unprocessable Content");
    expect(body.details.issues).toEqual(
      expect.arrayContaining([
        { path: "body/name", message: expect.any(String) },
        { path: "body/age", message: expect.any(String) },
      ]),
    );
    expect(res.text).not.toContain('"schema"');
    expect(res.text).not.toContain('"value"');
  });

  it("keep 400 for parse errors", async () => {
    const res = await postJson(build(on), "/json", "{bad");
    expect(res.status).toBe(400);
    expect(res.json()).toEqual({ statusCode: 400, message: "Bad Request" });
  });

  it("hide the message of other 4xx errors", async () => {
    thrown = () => {
      throw Object.assign(new Error("SECRET"), { status: 409 });
    };
    const res = await call(build(on));
    expect(res.status).toBe(409);
    expect(res.json()).toEqual({ statusCode: 409, message: "Conflict" });
  });
});

describe("KitElysiaNotFoundHandler", () => {
  it("answers unknown routes with a kit 404", async () => {
    const res = await call(build(undefined, { notFound: true }), "/missing");
    expect(res.status).toBe(404);
    expect(res.json()).toEqual({ statusCode: 404, message: "Not Found" });
  });

  it("leaves other errors to the next handler", async () => {
    thrown = () => {
      throw new BadRequestError("Kept");
    };
    const res = await call(build(undefined, { notFound: true }));
    expect(res.json()).toEqual({ statusCode: 400, message: "Kept" });
  });
});

describe("logging", () => {
  it("logs with console.error when log is true", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {
      /* silenced */
    });
    const error = new BadRequestError();
    thrown = () => {
      throw error;
    };
    await call(build({ log: true }));
    expect(spy).toHaveBeenCalledWith(error);
  });

  it("calls a custom logger with the error and the context", async () => {
    const log = jest.fn();
    const error = new BadRequestError();
    thrown = () => {
      throw error;
    };
    await call(build({ log }));
    expect(log).toHaveBeenCalledWith(
      error,
      expect.objectContaining({ code: expect.anything() }),
    );
  });
});

// Elysia 1.2 and 1.3 send the returned Response with `set.status`.
describe("KitElysiaErrorHandler and set.status", () => {
  it.each([
    ["a kit error", {}, () => new KitHttpError(409, "Taken"), 409],
    [
      "an unknown error with handleUnknownErrors",
      { handleUnknownErrors: true },
      () => new Error("SECRET"),
      500,
    ],
    ["an unknown error", {}, () => ({ status: 418, message: "SECRET" }), 500],
  ])("matches the response for %s", (_name, options, make, status) => {
    // What Elysia 1.2 had set from a thrown `{ status: 418 }`.
    const set: { status?: number | string } = { status: 418 };
    const res = KitElysiaErrorHandler(options)({ error: make(), set });
    expect(res?.status).toBe(status);
    expect(set.status).toBe(status);
  });

  it("leaves set.status to Elysia for its own 4xx errors", () => {
    const set: { status?: number | string } = { status: 400 };
    const res = KitElysiaErrorHandler()({
      code: "VALIDATION",
      error: new Error("x"),
      set,
    });
    expect(res).toBeUndefined();
    expect(set.status).toBe(400);
  });
});

describe("helpers", () => {
  it("pathOf falls back to the request URL, then to nothing", () => {
    expect(
      pathOf({
        error: null,
        set: {},
        request: new Request("http://localhost/a?b=1"),
      }),
    ).toBe("/a");
    expect(pathOf({ error: null, set: {} })).toBeUndefined();
  });

  it("fromElysiaError defaults a client code without a status to 400", () => {
    const out = fromElysiaError({
      code: "INVALID_COOKIE_SIGNATURE",
      error: new Error("bad cookie"),
      set: {},
    }) as KitHttpError;
    expect(out.toJSON()).toEqual({ statusCode: 400, message: "Bad Request" });
  });

  it("fromElysiaError handles validation errors without a type or paths", () => {
    const error = Object.assign(new Error("x"), {
      status: 422,
      all: [{ message: "Expected object" }],
    });
    const out = fromElysiaError({
      code: "VALIDATION",
      error,
      set: {},
    }) as KitHttpError;
    expect(out.toJSON()).toMatchObject({
      details: { issues: [{ path: "", message: "Expected object" }] },
    });
  });

  it("fromElysiaError names an unregistered 4xx by class", () => {
    const error = Object.assign(new Error("x"), { status: 499 });
    const out = fromElysiaError({
      code: "PARSE",
      error,
      set: {},
    }) as KitHttpError;
    expect(out.toJSON()).toEqual({ statusCode: 499, message: "Client Error" });
  });

  it("fromElysiaError handles a missing error value", () => {
    const out = fromElysiaError({
      code: "PARSE",
      error: undefined,
      set: {},
    }) as KitHttpError;
    expect(out.toJSON()).toEqual({ statusCode: 400, message: "Bad Request" });
  });
});
