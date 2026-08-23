import {
  useState,
  type FormEvent,
} from "react";

import {
  askDocumentQuestion,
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
}

export default function ChatPanel({
  documentId,
}: ChatPanelProps) {
  const [
    input,
    setInput,
  ] = useState("");

  const [
    messages,
    setMessages,
  ] = useState<Message[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    const question =
      input.trim();

    if (!question) {
      return;
    }

    if (loading) {
      return;
    }

    setError("");

    const userMessage: Message = {
      id:
        crypto.randomUUID(),
      role: "user",
      content:
        question,
    };

    setMessages(
      (previous) => [
        ...previous,
        userMessage,
      ]
    );

    setInput("");
    setLoading(true);

    try {
      const result =
        await askDocumentQuestion(
          documentId,
          question
        );

      const assistantMessage:
        Message = {
          id:
            crypto.randomUUID(),
          role: "assistant",
          content:
            result.answer,
          sources:
            result.sources,
        };

      setMessages(
        (previous) => [
          ...previous,
          assistantMessage,
        ]
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to get an AI response.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="chat-panel">
      <div className="chat-panel__header">
        <h2>
          Ask about this document
        </h2>

        <p>
          Answers are generated
          using the document's
          content.
        </p>
      </div>

      <div className="chat-panel__messages">
        {messages.length === 0 && (
          <div className="chat-panel__empty">
            <p>
              Ask a question about
              this document.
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
                What is this document about?
              </button>

              <button
                type="button"
                onClick={() =>
                  setInput(
                    "What are the most important points?"
                  )
                }
              >
                What are the important points?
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

        {messages.map(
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
              </div>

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

        {loading && (
          <div className="chat-message chat-message--assistant">
            <div className="chat-message__role">
              AI Assistant
            </div>

            <div className="chat-message__content">
              Thinking...
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="chat-panel__error">
          {error}
        </div>
      )}

      <form
        className="chat-panel__form"
        onSubmit={
          handleSubmit
        }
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
          disabled={loading}
        />

        <button
          type="submit"
          disabled={
            loading ||
            !input.trim()
          }
        >
          {loading
            ? "Generating..."
            : "Ask AI"}
        </button>
      </form>
    </section>
  );
}