const RAW_API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

// The deployed service moved hosts, and the build environment still points at the
// old address, so map it here until the environment variable is updated.
export const API_BASE_URL = RAW_API_BASE_URL.replace(
  "https://nego-backend.onrender.com",
  "https://nego-api.onrender.com"
);

export const resolveSocketBaseUrl = (): string => {
  const base = API_BASE_URL.replace(/\/api\/v1\/?$/, "");
  if (base.startsWith("https://")) return base;
  if (base.startsWith("http://")) return base;
  return `http://${base}`;
};

export const resolveImageUrl = (path?: string): string => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const base = API_BASE_URL.replace("/api/v1", "");
  if (path.startsWith("/uploads")) return `${base}${path}`;
  if (path.startsWith("uploads/")) return `${base}/${path}`;
  // filename only
  return `${base}/uploads/${path}`;
};

export async function apiRequest<T = any>(
  endpoint: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: any;
    headers?: Record<string, string>;
    isFormData?: boolean;
  } = {}
): Promise<{ success: boolean; data?: T; message?: string; error?: string; [key: string]: any }> {
  const { method = "GET", body, headers = {}, isFormData = false } = options;

  const token = typeof window !== "undefined" ? localStorage.getItem("nego_token") : null;

  const reqHeaders: Record<string, string> = {
    ...headers,
  };

  if (token) {
    reqHeaders["Authorization"] = `Bearer ${token}`;
  }

  if (!isFormData && body && typeof body === "object") {
    reqHeaders["Content-Type"] = "application/json";
  }

  // The API sleeps when idle on the free tier, and a sleeping instance needs
  // close to a minute to boot. A visitor should never see that as an error, so
  // keep trying for a little over ninety seconds and only fail after that.
  const ATTEMPT_TIMEOUT_MS = 45000;
  const TOTAL_WAIT_MS = 100000;
  const RETRY_DELAYS_MS = [0, 3000, 6000, 10000, 15000, 20000];
  const startedAt = Date.now();

  let res: Response | null = null;
  let lastError: any = null;

  for (let attempt = 0; attempt < RETRY_DELAYS_MS.length; attempt += 1) {
    const delay = RETRY_DELAYS_MS[attempt];
    if (delay > 0) {
      if (Date.now() - startedAt + delay >= TOTAL_WAIT_MS) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
    const remaining = TOTAL_WAIT_MS - (Date.now() - startedAt);
    const attemptTimeout = Math.max(5000, Math.min(ATTEMPT_TIMEOUT_MS, remaining));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), attemptTimeout);
    try {
      res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers: reqHeaders,
        body: isFormData ? body : body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
      clearTimeout(timer);
      break;
    } catch (error: any) {
      clearTimeout(timer);
      lastError = error;
      // A real answer from the server, even an error one, is never retried.
      if (error?.name !== "AbortError" && !/Failed to fetch|NetworkError|load failed/i.test(error?.message || "")) {
        break;
      }
    }
  }

  try {
    if (!res) {
      const timedOut = lastError?.name === "AbortError";
      // Say which host we could not reach: a stale cached bundle pointed at a dead
      // host is invisible otherwise, and it looks exactly like a slow cold start.
      console.warn(
        `[NeGo] no response from ${API_BASE_URL}${endpoint} after ${Math.round(
          (Date.now() - startedAt) / 1000
        )}s (${timedOut ? "timed out" : "network error"})`,
        lastError?.message || lastError
      );
      return {
        success: false,
        message: timedOut
          ? "The server is still starting. It can take up to a minute, so give it a moment and try again."
          : "The app cannot reach its server right now. Check your connection and reload the page.",
        error: timedOut ? "timeout" : "unreachable",
      };
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      // A gateway answer or a suspended host, never the API itself.
      console.warn(
        `[NeGo] ${API_BASE_URL}${endpoint} answered ${res.status} with ${contentType || "no content type"} instead of JSON - the app may be talking to a host that is not the API`
      );
      return {
        success: false,
        message: "The app cannot reach its server right now. Reload the page to pick up the latest version.",
        error: "non_json_response",
      };
    }

    const data = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: data.message || data.errors?.[0] || "That did not work. Please try again.",
        error: data.message || "Failed",
      };
    }

    return data;
  } catch (error: any) {
    console.warn(`[NeGo] could not read the answer from ${API_BASE_URL}${endpoint}`, error?.message || error);
    return {
      success: false,
      message: "The app cannot reach its server right now. Check your connection and reload the page.",
      error: error?.message || "unreadable_response",
    };
  }
}
