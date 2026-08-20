import type { Document } from "../types/document";

const documents: Document[] = [
  {
    id: "doc-001",
    name: "Project Requirements.pdf",
    type: "PDF",
    size: 2450000,
    uploadedAt: "2026-08-15",
    status: "processed",
    pages: 12,
    summary:
      "Project requirements and technical specifications for the document intelligence platform.",
  },
  {
    id: "doc-002",
    name: "Software Architecture.pdf",
    type: "PDF",
    size: 3800000,
    uploadedAt: "2026-08-14",
    status: "processed",
    pages: 24,
    summary:
      "System architecture, services, database design, and deployment strategy.",
  },
  {
    id: "doc-003",
    name: "Meeting Notes.docx",
    type: "DOCX",
    size: 1200000,
    uploadedAt: "2026-08-12",
    status: "processed",
    pages: 6,
    summary:
      "Notes and action items from the latest engineering team meeting.",
  },
  {
    id: "doc-004",
    name: "Research Paper.pdf",
    type: "PDF",
    size: 5200000,
    uploadedAt: "2026-08-10",
    status: "processing",
    pages: 31,
    summary:
      "Research paper currently being analyzed by the document processing pipeline.",
  },
];

export async function getDocuments(): Promise<Document[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return documents;
}

export async function getDocumentById(
  id: string
): Promise<Document | undefined> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  return documents.find((document) => document.id === id);
}