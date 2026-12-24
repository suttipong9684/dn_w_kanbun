import {
  ApiErrorSchema,
  type ApiErrorBody,
  type RouteRequest,
  type RouteResult,
  type RouteShape,
} from "@kanbun/contracts";

export class ApiError extends Error {
  readonly code: string;
  readonly issues: ApiErrorBody["issues"];

  constructor(
    readonly status: number,
    { code, message, issues }: ApiErrorBody,
  ) {
    super(message);
    this.code = code;
    this.issues = issues;
  }
}

type RequestParts = {
  params?: Record<string, unknown>;
  query?: Record<string, unknown>;
  body?: unknown;
};

export async function api<R extends RouteShape>(
  route: R,
  request: RouteRequest<R>,
): Promise<RouteResult<R>> {
  const { params, query, body }: RequestParts = request;

  const response = await fetch(`/api${fillPath(route.path, params)}${toSearch(query)}`, {
    method: route.method,
    ...(body !== undefined && {
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    }),
  });

  if (response.ok) return route.response.parse(await readJson(response)) as RouteResult<R>;

  const error = new ApiError(response.status, await readError(response));
  if (error.code === "UNAUTHORIZED") goToLogin();
  throw error;
}

function fillPath(path: string, params: RequestParts["params"] = {}): string {
  return path.replace(/:(\w+)/g, (_, name) => encodeURIComponent(String(params[name])));
}

function toSearch(query: RequestParts["query"] = {}): string {
  const entries = Object.entries(query).filter(([, value]) => value !== undefined);
  if (entries.length === 0) return "";
  return `?${new URLSearchParams(entries.map(([name, value]) => [name, String(value)]))}`;
}

async function readJson(response: Response): Promise<unknown> {
  return response.status === 204 ? undefined : response.json();
}

async function readError(response: Response): Promise<ApiErrorBody> {
  const body = ApiErrorSchema.safeParse(await response.json().catch(() => null));
  if (body.success) return body.data;
  return {
    code: "UNEXPECTED_RESPONSE",
    message: "The server did not answer correctly. Try again in a moment.",
  };
}

function goToLogin(): void {
  // The browser may keep this page for the Back button, when someone else may be logged in.
  document.documentElement.hidden = true;
  // A full page load also drops every cached board.
  location.replace("/login");
}
