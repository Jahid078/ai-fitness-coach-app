import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY in env." },
        { status: 500 }
      );
    }

    const imgRes = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt,
        size: "512x512",
        n: 1
      })
    });

    const data = await imgRes.json();

    if (!imgRes.ok) {
      console.error("Image API error", data);
      return NextResponse.json(
        { error: "Image API error", details: data },
        { status: 500 }
      );
    }

    const url = data.data[0]?.url;
    return NextResponse.json({ url });
  } catch (err) {
    console.error("Image server error", err);
    return NextResponse.json(
      { error: "Failed to generate image", details: String(err) },
      { status: 500 }
    );
  }
}
