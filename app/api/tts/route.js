import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { text } = await req.json();
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID || "Rachel";

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing ELEVENLABS_API_KEY in env." },
        { status: 500 }
      );
    }

    const ttsRes = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_monolingual_v1",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        })
      }
    );

    if (!ttsRes.ok) {
      const err = await ttsRes.text();
      console.error("ElevenLabs error", err);
      return NextResponse.json(
        { error: "TTS API error", details: err },
        { status: 500 }
      );
    }

    const arrayBuffer = await ttsRes.arrayBuffer();
    return new NextResponse(Buffer.from(arrayBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg"
      }
    });
  } catch (err) {
    console.error("TTS server error", err);
    return NextResponse.json(
      { error: "Failed to generate TTS", details: String(err) },
      { status: 500 }
    );
  }
}
