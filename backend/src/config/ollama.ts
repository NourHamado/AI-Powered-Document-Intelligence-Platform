const ollamaBaseUrl =
  process.env.OLLAMA_BASE_URL ||
  "http://localhost:11434";

const ollamaEmbeddingModel =
  process.env.OLLAMA_EMBEDDING_MODEL ||
  "nomic-embed-text";

const ollamaChatModel =
  process.env.OLLAMA_CHAT_MODEL ||
  "llama3.2:3b";

export {
  ollamaBaseUrl,
  ollamaEmbeddingModel,
  ollamaChatModel,
};