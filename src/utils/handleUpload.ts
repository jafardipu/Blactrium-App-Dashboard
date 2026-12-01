import { fetchWithSession } from "./authSession";

type UploadResponse = {
  success?: boolean;
  message?: string;
  data?: {
    imageUrl?: string;
  };
};

export const handleUpload = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetchWithSession(`${process.env.NEXT_PUBLIC_BASE_URL}/image`, {
    method: "POST",
    body: formData,
  });

  const payload = (await res.json().catch(() => ({}))) as UploadResponse;
  const imageUrl = payload?.data?.imageUrl;

  if (!res.ok || !imageUrl) {
    throw payload || new Error("Image upload failed");
  }

  return imageUrl;
};
