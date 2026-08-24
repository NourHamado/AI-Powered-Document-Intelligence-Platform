import type { DragEvent } from "react";
import type { ChangeEvent } from "react";
import { useState } from "react";
import { useRef } from "react";

import { useNavigate } from "react-router-dom";

import {
  uploadDocument,
} from "../services/documentService";

export default function Upload() {
  const navigate = useNavigate();

  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [isDragging, setIsDragging] =
    useState(false);

  const [isUploading, setIsUploading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    selectFile(file);
  };

  const selectFile = (file: File) => {
    setError("");

    if (
      file.type !==
      "application/pdf"
    ) {
      setSelectedFile(null);

      setError(
        "Please select a PDF file."
      );

      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    setIsDragging(false);

    const file =
      event.dataTransfer.files?.[0];

    if (file) {
      selectFile(file);
    }
  };

  const handleDragOver = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError(
        "Please select a PDF file first."
      );

      return;
    }

    try {
      setIsUploading(true);
      setError("");

      await uploadDocument(
        selectedFile
      );

      navigate("/documents");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload the document."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (
    bytes: number
  ) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(
        bytes / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      bytes /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Upload document</h1>

          <p>
            Add a PDF document to your
            personal document library.
          </p>
        </div>
      </div>

      <div className="upload-card">
        {!selectedFile ? (
          <div
            className={`upload-zone ${
              isDragging
                ? "dragging"
                : ""
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="upload-icon">
              ↑
            </div>

            <h2>
              Upload your document
            </h2>

            <p>
              Drag and drop a PDF here,
              or choose a file from your
              computer.
            </p>

            <button
              type="button"
              className="primary-button upload-browse-button"
              onClick={handleBrowseClick}
            >
              Choose PDF
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              hidden
            />

            <small>
              PDF files only
            </small>
          </div>
        ) : (
          <div className="selected-file-card">
            <div className="selected-file-icon">
              PDF
            </div>

            <div className="selected-file-info">
              <strong>
                {selectedFile.name}
              </strong>

              <span>
                {formatFileSize(
                  selectedFile.size
                )}
              </span>
            </div>

            <button
              type="button"
              className="file-remove-button"
              onClick={handleRemoveFile}
              disabled={isUploading}
              aria-label="Remove selected file"
            >
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="error-message upload-error">
            {error}
          </div>
        )}

        {selectedFile && (
          <div className="upload-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={handleRemoveFile}
              disabled={isUploading}
            >
              Choose another
            </button>

            <button
              type="button"
              className="primary-button"
              onClick={handleUpload}
              disabled={isUploading}
            >
              {isUploading
                ? "Uploading..."
                : "Upload document"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}