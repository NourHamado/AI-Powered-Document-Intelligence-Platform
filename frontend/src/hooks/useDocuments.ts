import { useEffect, useState } from "react";
import type { Document } from "../types/document";
import { getDocuments } from "../services/documentService";

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDocuments() {
      try {
        setLoading(true);

        const data = await getDocuments();

        setDocuments(data);
      } catch {
        setError("Unable to load documents.");
      } finally {
        setLoading(false);
      }
    }

    loadDocuments();
  }, []);

  return {
    documents,
    loading,
    error,
  };
}