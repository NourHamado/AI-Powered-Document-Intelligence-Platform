import { useState } from "react";
import type { ChangeEvent } from "react";

import {
  createUpload,
  uploadToS3,
} from "../services/api";

import {
  useNavigate,
} from "react-router-dom";

export default function Upload() {
  const navigate =
    useNavigate();

  const [file, setFile] =
    useState<File | null>(null);

  const [uploading, setUploading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [progress, setProgress] =
    useState("");

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (
      selectedFile.type !==
      "application/pdf"
    ) {
      setError(
        "Only PDF files are supported."
      );

      setFile(null);

      return;
    }

    setError("");
    setFile(selectedFile);
  }

  async function handleUpload() {
    if (!file) {
      setError(
        "Please select a PDF file."
      );

      return;
    }

    try {
      setUploading(true);
      setError("");

      setProgress(
        "Creating upload..."
      );

      const response =
        await createUpload(
          file.name,
          file.type,
          file.size
        );

      setProgress(
        "Uploading to S3..."
      );

      await uploadToS3(
        response.data.uploadUrl,
        file
      );

      setProgress(
        "Upload complete."
      );

      navigate(
        `/documents/${response.data.documentId}`
      );
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <h1>
        Upload Document
      </h1>

      {error && (
        <p>{error}</p>
      )}

      <input
        type="file"
        accept="application/pdf"
        onChange={
          handleFileChange
        }
        disabled={uploading}
      />

      {file && (
        <div>
          <p>
            {file.name}
          </p>

          <p>
            {(
              file.size /
              1024 /
              1024
            ).toFixed(2)}{" "}
            MB
          </p>
        </div>
      )}

      {progress && (
        <p>{progress}</p>
      )}

      <button
        onClick={handleUpload}
        disabled={
          !file || uploading
        }
      >
        {uploading
          ? "Uploading..."
          : "Upload PDF"}
      </button>
    </div>
  );
}