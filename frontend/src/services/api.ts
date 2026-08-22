const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

interface ApiRequestOptions
  extends RequestInit {
  requiresAuth?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    requiresAuth = false,
    headers,
    ...fetchOptions
  } = options;

  const requestHeaders = new Headers(
    headers
  );

  if (
    fetchOptions.body &&
    !(fetchOptions.body instanceof FormData)
  ) {
    requestHeaders.set(
      "Content-Type",
      "application/json"
    );
  }

  if (requiresAuth) {
    const token =
      localStorage.getItem("auth_token");

    if (token) {
      requestHeaders.set(
        "Authorization",
        `Bearer ${token}`
      );
    }
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...fetchOptions,
      headers: requestHeaders,
    }
  );

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "The server returned an invalid response."
    );
  }

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Something went wrong.";

    throw new Error(message);
  }

  return data as T;
}