import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  getDocumentChatHistory,
  streamDocumentQuestion,
  type AIChatSource,
} from "../services/documentService";

interface ChatPanelProps {
  documentId: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: AIChatSource[];
  createdAt?: string;
  rewrittenQuestion?: string;
  streaming?: boolean;
}

export default function ChatPanel({
  documentId,
}: ChatPanelProps) {
  const [
    messages,
    setMessages,
  ] = useState<Message[]>([]);

  const [
    input,
    setInput,
  ] = useState("");

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    loadingHistory,
    setLoadingHistory,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const abortControllerRef =
    useRef<AbortController | null>(
      null
    );

  const messagesEndRef =
    useRef<HTMLDivElement | null>(
      null
    );

  useEffect(() => {
    loadChatHistory();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [documentId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView(
      {
        behavior: "smooth",
      }
    );
  }, [messages]);

  async function loadChatHistory() {
    try {
      setLoadingHistory(true);
      setError("");

      const history =
        await getDocumentChatHistory(
          documentId
        );

      const restoredMessages: Message[] =
        [];

      history.forEach(
        (interaction) => {
          restoredMessages.push({
            id:
              `${interaction.id}-question`,

            role: "user",

            content:
              interaction.question,

            createdAt:
              interaction.createdAt,
          });

          restoredMessages.push({
            id:
              `${interaction.id}-answer`,

            role: "assistant",

            content:
              interaction.answer,

            createdAt:
              interaction.createdAt,
          });
        }
      );

      setMessages(
        restoredMessages
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load chat history.";

      setError(message);
    } finally {
      setLoadingHistory(false);
    }
  }

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    const question =
      input.trim();

    if (
      !question ||
      loading ||
      loadingHistory
    ) {
      return;
    }

    setError("");
    setInput("");
    setLoading(true);

    /*
     * Add user message immediately.
     */
    const userMessage: Message = {
      id:
        crypto.randomUUID(),

      role: "user",

      content: question,

      createdAt:
        new Date().toISOString(),
    };

    /*
     * Create an empty assistant
     * message.
     *
     * Tokens will be appended to
     * this message as they arrive.
     */
    const assistantMessageId =
      crypto.randomUUID();

    const assistantMessage:
      Message = {
        id:
          assistantMessageId,

        role: "assistant",

        content: "",

        createdAt:
          new Date().toISOString(),

        streaming: true,
      };

    setMessages(
      (previous) => [
        ...previous,
        userMessage,
        assistantMessage,
      ]
    );

    const controller =
      new AbortController();

    abortControllerRef.current =
      controller;

    try {
      await streamDocumentQuestion(
        documentId,
        question,
        {
          onStart() {
            /*
             * Stream has started.
             */
          },

          onToken(token) {
            /*
             * Append each token to
             * the existing assistant
             * message.
             */
            setMessages(
              (previous) =>
                previous.map(
                  (message) => {
                    if (
                      message.id !==
                      assistantMessageId
                    ) {
                      return message;
                    }

                    return {
                      ...message,
                      content:
                        message.content +
                        token,
                    };
                  }
                )
            );
          },

          onComplete(data) {
            /*
             * Mark the assistant
             * message as complete.
             */
            setMessages(
              (previous) =>
                previous.map(
                  (message) => {
                    if (
                      message.id !==
                      assistantMessageId
                    ) {
                      return message;
                    }

                    return {
                      ...message,

                      streaming:
                        false,

                      sources:
                        data.sources,

                      rewrittenQuestion:
                        data.rewrittenQuestion,

                      /*
                       * Replace temporary
                       * frontend ID with
                       * database ID.
                       */
                      id:
                        data.interactionId,
                    };
                  }
                )
            );
          },

          onError(message) {
            setError(message);
          },
        },
        controller.signal
      );
    } catch (err) {
      if (
        controller.signal.aborted
      ) {
        return;
      }

      const message =
        err instanceof Error
          ? err.message
          : "Unable to generate an AI response.";

      setError(message);

      /*
       * Remove the temporary
       * assistant message.
       */
      setMessages(
        (previous) =>
          previous.filter(
            (message) =>
              message.id !==
              assistantMessageId
          )
      );
    } finally {
      setLoading(false);

      abortControllerRef.current =
        null;
    }
  }

  function stopGeneration() {
    abortControllerRef.current?.abort();

    setLoading(false);

    /*
     * Remove the incomplete assistant
     * message from the UI.
     *
     * It was NOT saved to PostgreSQL
     * because generation was aborted.
     */
    setMessages(
      (previous) =>
        previous.filter(
          (message) =>
            !message.streaming
        )
    );
  }

  function formatDate(
    date?: string
  ) {
    if (!date) {
      return "";
    }

    return new Date(
      date
    ).toLocaleString();
  }

  return (
    <section className="chat-panel">
      <div className="chat-panel__header">
        <div>
          <h2>
            Ask about this document
          </h2>

          <p>
            Ask questions about the
            contents of this document.
          </p>
        </div>
      </div>

      <div className="chat-panel__messages">
        {loadingHistory && (
          <div className="chat-panel__loading">
            Loading conversation...
          </div>
        )}

        {!loadingHistory &&
          messages.length === 0 && (
            <div className="chat-panel__empty">
              <p>
                No conversation yet.
              </p>

              <p>
                Ask a question to start
                chatting with your
                document.
              </p>

              <div className="chat-panel__examples">
                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      "What is this document about?"
                    )
                  }
                >
                  What is this document
                  about?
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      "What are the main points?"
                    )
                  }
                >
                  What are the main
                  points?
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      "Summarize this document."
                    )
                  }
                >
                  Summarize this document.
                </button>
              </div>
            </div>
          )}

        {!loadingHistory &&
          messages.map(
            (message) => (
              <div
                key={message.id}
                className={`chat-message chat-message--${message.role}`}
              >
                <div className="chat-message__role">
                  {message.role ===
                  "user"
                    ? "You"
                    : "AI Assistant"}
                </div>

                <div className="chat-message__content">
                  {message.content}

                  {message.streaming && (
                    <span className="chat-cursor">
                      ▌
                    </span>
                  )}
                </div>

                {message.createdAt && (
                  <div className="chat-message__time">
                    {formatDate(
                      message.createdAt
                    )}
                  </div>
                )}

                {message.rewrittenQuestion && (
                  <details className="chat-message__retrieval">
                    <summary>
                      Retrieval question
                    </summary>

                    <p>
                      {
                        message.rewrittenQuestion
                      }
                    </p>
                  </details>
                )}

                {message.sources &&
                  message.sources.length >
                    0 && (
                    <details className="chat-message__sources">
                      <summary>
                        View sources
                      </summary>

                      {message.sources.map(
                        (
                          source,
                          index
                        ) => (
                          <div
                            key={
                              source.id
                            }
                            className="chat-source"
                          >
                            <strong>
                              Source{" "}
                              {index + 1}
                            </strong>

                            <p>
                              {
                                source.content
                              }
                            </p>

                            <small>
                              Similarity:{" "}
                              {(
                                source.similarity *
                                100
                              ).toFixed(
                                1
                              )}
                              %
                            </small>
                          </div>
                        )
                      )}
                    </details>
                  )}
              </div>
            )
          )}

        <div
          ref={messagesEndRef}
        />
      </div>

      {error && (
        <div className="chat-panel__error">
          {error}
        </div>
      )}

      <form
        className="chat-panel__form"
        onSubmit={handleSubmit}
      >
        <textarea
          value={input}
          onChange={(event) =>
            setInput(
              event.target.value
            )
          }
          placeholder="Ask a question about this document..."
          rows={3}
          disabled={
            loading ||
            loadingHistory
          }
        />

        {loading ? (
          <button
            type="button"
            onClick={
              stopGeneration
            }
          >
            Stop generating
          </button>
        ) : (
          <button
            type="submit"
            disabled={
              loadingHistory ||
              !input.trim()
            }
          >
            Ask AI
          </button>
        )}
      </form>
    </section>
  );
}