# AI Fitness Coach App

AI-powered fitness assistant built with **Next.js 14**, **Tailwind CSS**, **Framer Motion**, and multiple AI APIs.

## Features Implemented

- User profile form (age, gender, height, weight, goal, fitness level, workout location, diet preference, medical history, stress level).
- AI-generated **Workout Plan** and **Diet Plan** using OpenAI (LLM).
- Dynamic prompt engineering – nothing is hardcoded, everything comes from AI.
- **AI Tips & Motivation** – tips + daily motivation quote from the model.
- **Voice**: ElevenLabs TTS endpoint to read workout or diet section.
- **Image Generation**: OpenAI Image API for exercise / meal previews.
- **Export as PDF** using `jspdf`.
- **Dark / Light mode** toggle.
- **Save plan in localStorage** and auto-load on refresh.
- **Regenerate Plan** button.
- Smooth, modern UI with **Framer Motion** animations.

## Getting Started

1. Install dependencies:

```bash
npm install
# or
yarn
```

2. Create `.env.local` in the root:

```bash
OPENAI_API_KEY=your_openai_key_here
ELEVENLABS_API_KEY=your_eleven_labs_key_here
ELEVENLABS_VOICE_ID=your_voice_id_optional
```

3. Run dev server:

```bash
npm run dev
# or
yarn dev
```

4. Open `http://localhost:3000` in your browser.

## Build & Deploy

```bash
npm run build
npm start
```

You can deploy to **Vercel** directly from this repo.
