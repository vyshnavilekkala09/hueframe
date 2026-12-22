const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:8000" : "");

export async function getServerPalette(file) {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch(`${API_BASE}/api/v1/images/palette`, {
    method: "POST",
    body: form,
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || "Palette service unavailable");
  }
  const result = await response.json();
  return Array.isArray(result.colors) ? result.colors : [];
}
