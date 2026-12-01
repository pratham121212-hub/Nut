import { NextResponse } from 'next/server'

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is missing from the server environment.' },
      { status: 500 },
    )
  }

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: [
                    'Use Google Search to find one interesting, medically accurate fact about human sperm.',
                    'Prefer reliable medical, university, government, or scientific sources.',
                    'Return one concise sentence only.',
                    'Do not provide medical advice.',
                    'Do not invent facts or sources.',
                  ].join(' '),
                },
              ],
            },
          ],
          tools: [{ google_search: {} }],
        }),
        signal: AbortSignal.timeout(30000),
      },
    )

    if (!response.ok) {
      console.error('Gemini API returned status:', response.status)
      return NextResponse.json(
        { error: 'Gemini could not generate a fact. Check API access and quota.' },
        { status: 502 },
      )
    }

    const result = await response.json()
    const candidate = result.candidates?.[0]
    const fact = (candidate?.content?.parts || [])
      .map((part: { text?: string }) => part.text || '')
      .join(' ')
      .trim()

    const sources = (candidate?.groundingMetadata?.groundingChunks || [])
      .map((chunk: any) => chunk.web)
      .filter(
        (web: any) =>
          web &&
          typeof web.uri === 'string' &&
          web.uri.startsWith('https://'),
      )

    const source = sources[0]

    if (!fact || !source) {
      return NextResponse.json(
        { error: 'Gemini did not return a fact with a web source. Try again later.' },
        { status: 502 },
      )
    }

    return NextResponse.json(
      {
        fact,
        sourceTitle: source.title || 'Web source',
        sourceUrl: source.uri,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
        },
      },
    )
  } catch (error) {
    console.error('Nut fact request failed:', error)
    return NextResponse.json(
      { error: 'Could not connect to the fact service.' },
      { status: 503 },
    )
  }
}