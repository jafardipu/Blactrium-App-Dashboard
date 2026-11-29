import { redirectToExpiredLogin, refreshSession } from "./authSession";

type UploadResponse = {
  success?: boolean;
  message?: string;
  data?: {
    imageUrl?: string;
  };
};

const uploadImage = (formData: FormData) =>
  fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/image`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

export const handleUpload = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("image", file);

  let res = await uploadImage(formData);

  if (res.status === 401) {
    const outcome = await refreshSession();
    if (outcome === "refreshed") {
      res = await uploadImage(formData);
    } else if (outcome === "expired") {
      redirectToExpiredLogin();
    }
  }

  const payload = (await res.json().catch(() => ({}))) as UploadResponse;
  const imageUrl = payload?.data?.imageUrl;

  if (!res.ok || !imageUrl) {
    throw payload || new Error("Image upload failed");
  }

  return imageUrl;
};
