declare module "pdf-parse" {
  interface PDFData {
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: Record<string, unknown> | null;
    version: string;
    text: string;
  }

  type PDFParse = (
    dataBuffer: Buffer
  ) => Promise<PDFData>;

  const pdfParse: PDFParse;

  export default pdfParse;
}