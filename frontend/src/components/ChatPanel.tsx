import { useState } from "react";
import type { FormEvent } from "react";

interface ChatPanelProps {
  documentName: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPanel({
  documentName,
}: ChatPanelProps) {
  const [input, setInput] = useState("");

  const [messages, setMessages] =
    useState<Message[]>([
      {
        role: "assistant",
        content: `I can answer questions about ${documentName}. What would you like to know?`,
      },
    ]);

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!input.trim()) {
      return;
    }

    const userMessage: Message = {
      role: "user",
      content: input,
    };

    const assistantMessage: Message = {
      role: "assistant",
      content:
        "This is a demo response. The AI document question-answering system will be connected in a later phase.",
    };

    setMessages((current) => [
      ...current,
      userMessage,
      assistantMessage,
    ]);

    setInput("");
  }

  return (
    <section className="chat-panel">
      <div className="chat-header">
        <div>
          <span className="ai-indicator">✦</span>

          <div>
            <h2>Ask AI</h2>
            <p>Ask questions about this document</p>
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${message.role}`}
          >
            {message.content}
          </div>
        ))}
      </div>

      <form
        className="chat-input"
        onSubmit={handleSubmit}
      >
        <input
          value={input}
          onChange={(event) =>
            setInput(event.target.value)
          }
          placeholder="Ask a question..."
        />

        <button
          type="submit"
          aria-label="Send message"
        >
          →
        </button>
      </form>
    </section>
  );
}