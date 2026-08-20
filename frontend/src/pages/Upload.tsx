import { useState } from "react";
import type { ChangeEvent } from "react";
import { Link } from "react-router-dom";

export default function Upload() {
  const [fileName, setFileName] = useState("");

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (file) {
      setFileName(file.name);
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Documents</p>

          <h1>Upload document</h1>

          <p>
            Upload a document for AI-powered analysis.
          </p>
        </div>
      </div>

      <div className="upload-container">
        <label className="upload-zone">
          <div className="upload-icon">
            ↑
          </div>

          <h2>
            Drag and drop your document
          </h2>

          <p>
            or click to browse from your computer
          </p>

          <span>
            PDF, DOCX, TXT · Maximum 25 MB
          </span>

          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
          />
        </label>

        {fileName && (
          <div className="selected-file">
            <div>
              <strong>{fileName}</strong>

              <p>
                Ready to upload
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => alert("Demo upload")}
            >
              Upload
            </button>
          </div>
        )}

        <div className="upload-info">
          <h3>What happens after upload?</h3>

          <ol>
            <li>
              Your document is securely stored.
            </li>

            <li>
              The document is processed and analyzed.
            </li>

            <li>
              AI extracts useful information.
            </li>

            <li>
              You can ask questions about the document.
            </li>
          </ol>
        </div>
      </div>

      <Link
        to="/documents"
        className="back-link"
      >
        ← Back to documents
      </Link>
    </div>
  );
}