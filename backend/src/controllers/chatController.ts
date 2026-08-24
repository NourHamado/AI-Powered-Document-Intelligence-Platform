import {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getDocumentForUser,
} from "../services/documentService";

import {
  getDocumentChatHistory,
} from "../services/chatHistoryService";

import {
  answerDocumentQuestion,
  streamDocumentQuestion,
} from "../services/ragService";

export async function getChatHistory(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId =
      req.user!.sub;

    const documentId =
      req.params.id;

    const document =
      await getDocumentForUser(
        documentId,
        userId
      );

    if (!document) {
      res.status(404).json({
        success: false,
        message: "Document not found.",
      });

      return;
    }

    const history =
      await getDocumentChatHistory(
        documentId,
        userId
      );

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Existing non-streaming endpoint.
 */
export async function askQuestion(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId =
      req.user!.sub;

    const documentId =
      req.params.id;

    const {
      question,
    } = req.body;

    if (
      typeof question !== "string" ||
      !question.trim()
    ) {
      res.status(400).json({
        success: false,
        message:
          "Question is required.",
      });

      return;
    }

    const document =
      await getDocumentForUser(
        documentId,
        userId
      );

    if (!document) {
      res.status(404).json({
        success: false,
        message: "Document not found.",
      });

      return;
    }

    const result =
      await answerDocumentQuestion(
        documentId,
        userId,
        question
      );

    res.status(200).json({
      success: true,

      data: {
        interactionId:
          result.interactionId,

        answer:
          result.answer,

        rewrittenQuestion:
          result.rewrittenQuestion,

        sources:
          result.sources,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Streaming conversational RAG endpoint.
 */
export async function streamQuestion(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId =
      req.user!.sub;

    const documentId =
      req.params.id;

    const {
      question,
    } = req.body;

    if (
      typeof question !== "string" ||
      !question.trim()
    ) {
      res.status(400).json({
        success: false,
        message:
          "Question is required.",
      });

      return;
    }

    /*
     * SECURITY:
     *
     * Verify that the document belongs
     * to the authenticated user.
     */
    const document =
      await getDocumentForUser(
        documentId,
        userId
      );

    if (!document) {
      res.status(404).json({
        success: false,
        message: "Document not found.",
      });

      return;
    }

    /*
     * Configure Server-Sent Events.
     */
    res.status(200);

    res.setHeader(
      "Content-Type",
      "text/event-stream"
    );

    res.setHeader(
      "Cache-Control",
      "no-cache, no-transform"
    );

    res.setHeader(
      "Connection",
      "keep-alive"
    );

    res.setHeader(
      "X-Accel-Buffering",
      "no"
    );

    /*
     * Flush headers immediately.
     */
    res.flushHeaders();

    /*
     * Abort Ollama if the browser
     * disconnects.
     */
    const abortController =
      new AbortController();

    let clientDisconnected =
      false;

    req.on("close", () => {
      clientDisconnected = true;

      abortController.abort();
    });

    /*
     * Tell the frontend that generation
     * has started.
     */
    sendSseEvent(
      res,
      {
        type: "start",
      }
    );

    try {
      const result =
        await streamDocumentQuestion(
          documentId,
          userId,
          question,
          (token) => {
            if (
              clientDisconnected ||
              res.writableEnded
            ) {
              return;
            }

            sendSseEvent(
              res,
              {
                type: "token",
                content: token,
              }
            );
          },
          abortController.signal
        );

      if (
        clientDisconnected ||
        res.writableEnded
      ) {
        return;
      }

      /*
       * Send metadata after generation.
       */
      sendSseEvent(
        res,
        {
          type: "complete",
          interactionId:
            result.interactionId,

          rewrittenQuestion:
            result.rewrittenQuestion,

          sources:
            result.sources,
        }
      );

      res.end();
    } catch (error) {
      if (
        abortController.signal
          .aborted
      ) {
        return;
      }

      console.error(
        "Streaming RAG error:",
        error
      );

      if (!res.writableEnded) {
        sendSseEvent(
          res,
          {
            type: "error",
            message:
              "Unable to generate an AI response.",
          }
        );

        res.end();
      }
    }
  } catch (error) {
    next(error);
  }
}

function sendSseEvent(
  res: Response,
  data: unknown
): void {
  res.write(
    `data: ${JSON.stringify(
      data
    )}\n\n`
  );
}