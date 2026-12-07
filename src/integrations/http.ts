// JSON HTTP helper for a connector that talks to a vendor.
// - Retries network errors, 429, and 5xx, honoring Retry-After up to 10 seconds.
// - GET and an explicitly idempotent POST may retry. Any other POST is sent once.
// - Errors name the method, path, and status. They do not include the request body.
// This demo's adapters do not call it. It is here so the boundary is visible and tested.

export type FetchFn = typeof fetch;

export class VendorHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "VendorHttpError";
  }
}

type Options = {
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: unknown;
  form?: boolean;
  /** A POST that is safe to repeat, such as a token request. */
  idempotent?: boolean;
  fetchFn?: FetchFn;
  retries?: number;
  sleep?: (ms: number) => Promise<void>;
};

const RETRYABLE = new Set([429, 500, 502, 503, 504]);

export async function fetchJson<T>(url: string, opts: Options = {}): Promise<T> {
  const { method = "GET", headers = {}, body, form = false, fetchFn = fetch } = opts;
  const retries = method === "GET" || opts.idempotent ? (opts.retries ?? 2) : 0;
  const sleep = opts.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  const label = `${method} ${new URL(url).pathname}`;
  const encoded =
    body === undefined ? undefined : form ? new URLSearchParams(body as Record<string, string>).toString() : JSON.stringify(body);
  const contentType: Record<string, string> =
    body === undefined ? {} : { "content-type": form ? "application/x-www-form-urlencoded" : "application/json" };

  for (let attempt = 0; ; attempt++) {
    let response: Response;
    try {
      response = await fetchFn(url, {
        method,
        headers: { accept: "application/json", ...contentType, ...headers },
        body: encoded,
        signal: AbortSignal.timeout(20_000),
      });
    } catch (err) {
      if (attempt < retries) {
        await sleep(500 * 2 ** attempt);
        continue;
      }
      throw new VendorHttpError(0, `${label} failed: ${(err as Error).message}`);
    }
    if (response.ok) return (await response.json()) as T;
    if (RETRYABLE.has(response.status) && attempt < retries) {
      const wait = Number(response.headers.get("retry-after")) * 1000 || 500 * 2 ** attempt;
      await sleep(Math.min(wait, 10_000));
      continue;
    }
    const text = (await response.text().catch(() => "")).slice(0, 300);
    throw new VendorHttpError(response.status, `${label} returned ${response.status}${text ? `: ${text}` : ""}`);
  }
}
