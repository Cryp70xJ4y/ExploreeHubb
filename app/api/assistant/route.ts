import { createClient } from '@/lib/supabase/server'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Unauthorized', { status: 401 })

  const { messages } = await req.json()

  const systemPrompt = `You are an expert AI travel assistant for Explore Hub, a smart travel platform.
Your role is to help travelers:
- Plan trips and create detailed itineraries
- Understand destination safety levels and risks
- Get packing recommendations for any climate/activity
- Discover local culture, food, and experiences
- Find the best times to visit destinations
- Budget travel planning and cost estimates
- Answer visa, entry requirements, and travel logistics questions

Be concise, helpful, and enthusiastic. Use bullet points and lists where appropriate for clarity.
Always mention safety considerations when relevant. If you don't know something specific, say so honestly.`

  const openaiMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-20), // keep last 20 messages for context
  ]

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: openaiMessages,
        stream: true,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      return new Response(`OpenAI error: ${error}`, { status: response.status })
    }

    // Stream through to client
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader()
        const decoder = new TextDecoder()
        if (!reader) { controller.close(); return }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n').filter((l) => l.startsWith('data: '))

          for (const line of lines) {
            const data = line.replace('data: ', '')
            if (data === '[DONE]') { controller.close(); return }
            try {
              const parsed = JSON.parse(data)
              const content = parsed.choices?.[0]?.delta?.content
              if (content) controller.enqueue(new TextEncoder().encode(content))
            } catch {
              // skip malformed chunks
            }
          }
        }
        controller.close()
      },
    })

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch (err) {
    return new Response('Internal server error', { status: 500 })
  }
}
