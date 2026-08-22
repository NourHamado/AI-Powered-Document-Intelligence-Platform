import type { FormEvent } from "react";
import type { ChangeEvent } from "react";
import { useState } from "react";


import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  uploadDocument,
} from "../services/documentService";

export default function Upload() {
  const navigate =
    useNavigate();

  const [file, setFile] =
    useState<File | null>(null);

  const [isUploading, setIsUploading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile =
      event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.type !==
      "application/pdf"
    ) {
      setError(
        "Please select a PDF file."
      );

      setFile(null);

      event.target.value = "";

      return;
    }

    if (
      selectedFile.size >
      10 * 1024 * 1024
    ) {
      setError(
        "The PDF must be 10 MB or smaller."
      );

      setFile(null);

      event.target.value = "";

      return;
    }

    setFile(
      selectedFile
    );
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!file) {
      setError(
        "Please select a PDF file."
      );

      return;
    }

    try {
      setIsUploading(true);
      setError("");
      setSuccess("");

      const document =
        await uploadDocument(
          file
        );

      setSuccess(
        "Document uploaded successfully."
      );

      navigate(
        `/documents/${document.id}`
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to upload document."
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <Link to="/documents">
            ← Back to documents
          </Link>

          <h1>
            Upload document
          </h1>

          <p>
            Upload a PDF for processing
            and AI analysis.
          </p>
        </div>
      </div>

      <div className="upload-card">
        <form
          onSubmit={
            handleSubmit
          }
        >
          <div className="form-group">
            <label htmlFor="file">
              PDF document
            </label>

            <input
              id="file"
              type="file"
              accept="application/pdf,.pdf"
              onChange={
                handleFileChange
              }
              disabled={
                isUploading
              }
            />

            <p className="form-help">
              PDF files only. Maximum
              size: 10 MB.
            </p>
          </div>

          {file && (
            <div className="selected-file">
              <strong>
                Selected file:
              </strong>

              <span>
                {file.name}
              </span>

              <span>
                {(
                  file.size /
                  1024 /
                  1024
                ).toFixed(2)}{" "}
                MB
              </span>
            </div>
          )}

          {error && (
            <div
              className="error-message"
              role="alert"
            >
              {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="primary-button"
            disabled={
              !file ||
              isUploading
            }
          >
            {isUploading
              ? "Uploading..."
              : "Upload PDF"}
          </button>
        </form>
      </div>
    </main>
  );
}