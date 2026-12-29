export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}),
        ...(options.staffPasscode ? { "x-staff-passcode": options.staffPasscode } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    throw new Error("Unable to reach AgosCheck. Check your connection and try again.");
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("AgosCheck returned an unexpected response. Please try again.");
  }

  if (!response.ok) {
    throw new Error(payload.error || "Your request could not be completed.");
  }
  return payload;
}
