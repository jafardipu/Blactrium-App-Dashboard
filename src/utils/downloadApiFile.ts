import { fetchWithSession } from "./authSession";

const NETWORK_ERROR = { message: "Export failed, please try again." };

// Reads `filename*=UTF-8''...` or `filename="..."` from a Content-Disposition header.
const fileNameFromHeader = (header: string | null) => {
  if (!header) return null;
  const encoded = header.match(/filename\*=(?:UTF-8'')?([^;]+)/i);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1].trim().replace(/^"|"$/g, ""));
    } catch {
      // fall through to the plain filename
    }
  }
  const plain = header.match(/filename="?([^";]+)"?/i);
  return plain ? plain[1].trim() : null;
};

/**
 * Downloads a file the API generates (e.g. an Excel export) and returns the saved file name.
 * The name comes from Content-Disposition, falling back to `fallbackFileName`.
 * On failure it throws `{ message }` (the API's JSON error body, or a network error), so it can be
 * passed to `handleApiError` / `firstErrorMessage`. A 401 refreshes the session and retries once.
 */
export const downloadApiFile = async (path: string, fallbackFileName: string) => {
  let res: Response;
  try {
    res = await fetchWithSession(`${process.env.NEXT_PUBLIC_BASE_URL}${path}`);
  } catch {
    throw NETWORK_ERROR;
  }

  if (!res.ok) {
    throw await res.json().catch(() => ({ message: "Download failed" }));
  }

  // A connection dropped mid-stream makes reading the body fail.
  let blob: Blob;
  try {
    blob = await res.blob();
  } catch {
    throw NETWORK_ERROR;
  }

  const fileName = fileNameFromHeader(res.headers.get("Content-Disposition")) || fallbackFileName;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return fileName;
};
