
import { NextResponse } from "next/server";



export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    const response = await fetch(
      "http://127.0.0.1:11434/api/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "qwen2.5-coder:32b",
          messages,
          stream: false,
        }),
      }
    );

    const raw = await response.text();

    if (!response.ok) {
      return NextResponse.json(
        { error: `Ollama error ${response.status}: ${raw || "Empty response"}` },
        { status: 502 }
      );
    }

    if (!raw.trim()) {
      return NextResponse.json(
        { error: "Ollama returned an empty response" },
        { status: 502 }
      );
    }

    const data = JSON.parse(raw);

    return NextResponse.json({
      content: data.message?.content || "Model returned no text",
    });

  } catch (error) {
    console.error("CHAT API ERROR:", error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : "Unknown server error",
      },
      { status: 500 }
    );
  }
}
