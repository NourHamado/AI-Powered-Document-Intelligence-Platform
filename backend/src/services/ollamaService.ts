import axios from "axios";
import readline from "readline";

const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL ||
  "http://localhost:11434";

const CHAT_MODEL =
  process.env.OLLAMA_CHAT_MODEL ||
  "llama3.2:3b";

const EMBEDDING_MODEL =
  process.env.OLLAMA_EMBEDDING_MODEL ||
  "nomic-embed-text";

interface OllamaGenerateResponse {
  response: string;
}

interface OllamaEmbeddingResponse {
  embedding: number[];
}

interface OllamaStreamChunk {
  response?: string;
  done?: boolean;
}

export async function generateWithOllama(
  prompt: string
): Promise<string> {
  const response =
    await axios.post<OllamaGenerateResponse>(
      `${OLLAMA_BASE_URL}/api/generate`,
      {
        model: CHAT_MODEL,
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
        },
      }
    );

  return response.data.response.trim();
}

export async function createEmbedding(
  text: string
): Promise<number[]> {
  const response =
    await axios.post<OllamaEmbeddingResponse>(
      `${OLLAMA_BASE_URL}/api/embeddings`,
      {
        model: EMBEDDING_MODEL,
        prompt: text,
      }
    );

  return response.data.embedding;
}

/**
 * Streams an Ollama response token-by-token.
 *
 * Ollama sends newline-delimited JSON.
 *
 * Each line looks approximately like:
 *
 * {
 *   "response": "The",
 *   "done": false
 * }
 */
export async function streamWithOllama(
  prompt: string,
  onToken: (token: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response =
    await axios.post(
      `${OLLAMA_BASE_URL}/api/generate`,
      {
        model: CHAT_MODEL,
        prompt,
        stream: true,
        options: {
          temperature: 0.2,
        },
      },
      {
        responseType: "stream",
        signal,
      }
    );

  const stream =
    response.data as NodeJS.ReadableStream;

  const reader =
    readline.createInterface({
      input: stream as NodeJS.ReadableStream &
        AsyncIterable<string>,
      crlfDelay: Infinity,
    });

  let fullAnswer = "";

  try {
    for await (
      const line of reader
    ) {
      if (!line.trim()) {
        continue;
      }

      if (signal?.aborted) {
        break;
      }

      let chunk: OllamaStreamChunk;

      try {
        chunk =
          JSON.parse(line);
      } catch {
        continue;
      }

      const token =
        chunk.response || "";

      if (token) {
        fullAnswer += token;

        onToken(token);
      }

      if (chunk.done) {
        break;
      }
    }
  } finally {
    reader.close();
  }

  return fullAnswer;
}