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
    method?: "GET" | "POST" | "PUT" | "DELETE";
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

  // The API sleeps when idle on the free tier, and the first request after a
  // quiet spell can take close to a minute, so wait longer before giving up.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 75000);

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: reqHeaders,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return {
        success: false,
        message: "The server sent something unexpected. Please try again in a moment.",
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
    clearTimeout(timeout);
    const timedOut = error?.name === "AbortError";
    return {
      success: false,
      message: timedOut
        ? "The server is taking a while to wake up. Please try again in a moment."
        : "Couldn't reach the server. Check your connection and try again.",
      error: timedOut ? "timeout" : error?.message,
    };
  }
}
