const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000/api";

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(options.headers || {}),
    }, 
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const responseText = await response.text();

  if (!response.ok) {
    console.error("API STATUS:", response.status);
    console.error("BACKEND RESPONSE:", responseText);

    let message = responseText;

    try {
      const errorData = JSON.parse(responseText);

      message =
        errorData.detail ||
        errorData.message ||
        JSON.stringify(errorData);
    } catch {
      // Keep original response
    }

    throw new Error(
      `API request failed: ${response.status} - ${message}`
    );
  }

  if (!responseText) {
    return undefined as T;
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    return responseText as T;
  }
}