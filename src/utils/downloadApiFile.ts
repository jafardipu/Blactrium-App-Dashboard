import { fetchWithSession } from "./authSession";

/**
 * Downloads a file the API generates (e.g. an Excel export) and saves it as `fileName`.
 * On failure it throws the API's JSON error body, so it can be passed to `handleApiError`.
 */
export const downloadApiFile = async (path: string, fileName: string) => {
  const res = await fetchWithSession(`${process.env.NEXT_PUBLIC_BASE_URL}${path}`);

  if (!res.ok) {
    throw await res.json().catch(() => ({ message: "Download failed" }));
  }

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
