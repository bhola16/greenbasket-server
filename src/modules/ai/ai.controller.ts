
import type { Request, Response } from "express";
import { chatWithAssistant, type ChatMessage } from "./ai.service.js";

export const chatWithAI = async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message (maximum 2000 characters).",
      });
    }

    if (
      history !== undefined &&
      (!Array.isArray(history) ||
        history.length > 10 ||
        !history.every(
          (item: any) =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string" &&
            item.content.length <= 2000,
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation history.",
      });
    }

    const answer = await chatWithAssistant(
      message.trim(),
      (history ?? []) as ChatMessage[],
    );

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      data: {
        answer,
      },
    });
  } catch (error) {
    console.error("AI assistant error:", error);

    return res.status(500).json({
      success: false,
      message: "The AI assistant is temporarily unavailable. Please try again.",
    });
  }
};
