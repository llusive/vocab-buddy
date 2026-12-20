const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export const apiFetch = async (url, options = {}) => {
  const requestUrl = url.startsWith("http")
    ? url
    : `${API_BASE_URL}${url}`;
  const response = await fetch(requestUrl, {
    credentials: "include",
    ...options,
  });

  if (response.status === 401 && !url.endsWith("/api/users/me")) {
    window.dispatchEvent(new CustomEvent("auth:unauthorized"));
  }

  return response;
};
