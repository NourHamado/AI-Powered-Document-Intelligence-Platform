import { getAccessToken } from "./authService";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    await getAccessToken();

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,

      headers: {
        "Content-Type": "application/json",

        Authorization:
          `Bearer ${token}`,

        ...options.headers,
      },
    }
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null
      );

    throw new Error(
      error?.message ||
        "API request failed."
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export async function createUpload(
  filename: string,
  contentType: string,
  fileSize: number
) {
  return request<{
    success: boolean;
    data: {
      documentId: string;
      uploadUrl: string;
      s3Key: string;
    };
  }>("/api/uploads", {
    method: "POST",
    body: JSON.stringify({
      filename,
      contentType,
      fileSize,
    }),
  });
}

export async function uploadToS3(
  uploadUrl: string,
  file: File
) {
  const response =
    await fetch(
      uploadUrl,
      {
        method: "PUT",
        headers: {
          "Content-Type":
            file.type,
        },
        body: file,
      }
    );

  if (!response.ok) {
    throw new Error(
      "Failed to upload file to S3."
    );
  }
}

export { request };