import { z } from 'zod'
import type { RevisionCommand } from './site'

const patchSchema = z.object({
  action: z.enum([
    'warmer',
    'cooler',
    'bolder',
    'quieter',
    'new_mark',
    'price',
    'shorter_about',
    'move',
    'headline',
    'emphasise',
    'none',
  ]),
  productName: z.string().max(80).optional(),
  headline: z.string().max(120).optional(),
  phrase: z.string().max(180).optional(),
  question: z.string().max(400).optional(),
})

export async function interpretRevision(instruction: string, productNames: string[]): Promise<
  | { kind: 'command'; command: RevisionCommand }
  | { kind: 'clarify'; question: string }
  | null
> {
  const key = process.env.OPENAI_API_KEY
  if (!key) return null
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch(process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You convert one website revision into JSON. Allowed actions: warmer, cooler, bolder, quieter, new_mark, price, shorter_about, move, headline, emphasise, none. Never invent products, prices, claims or contact details. headline text must be copied from the instruction. emphasise phrase must be copied from the instruction. move uses a product name from the supplied list. If the request is ambiguous, use action none and a question. Return JSON only.',
          },
          {
            role: 'user',
            content: JSON.stringify({ instruction, productNames }),
          },
        ],
      }),
    })
    if (!response.ok) return null
    const body = (await response.json()) as { choices?: { message?: { content?: string } }[] }
    const content = body.choices?.[0]?.message?.content
    if (!content) return null
    const parsed = patchSchema.safeParse(JSON.parse(content))
    if (!parsed.success) return null
    const patch = parsed.data
    if (patch.action === 'none') return { kind: 'clarify', question: patch.question || 'Say which one change you want.' }
    if (patch.action === 'move') {
      if (!patch.productName) return { kind: 'clarify', question: 'Which product should move to the top?' }
      return { kind: 'command', command: { type: 'move', productName: patch.productName } }
    }
    if (patch.action === 'headline') {
      if (!patch.headline || !instruction.toLowerCase().includes(patch.headline.toLowerCase())) {
        return { kind: 'clarify', question: 'Put the exact new headline in quotes.' }
      }
      return { kind: 'command', command: { type: 'headline', text: patch.headline } }
    }
    if (patch.action === 'emphasise') {
      if (!patch.phrase || !instruction.toLowerCase().includes(patch.phrase.toLowerCase())) {
        return { kind: 'clarify', question: 'Name the phrase to emphasise.' }
      }
      return { kind: 'command', command: { type: 'emphasise', phrase: patch.phrase } }
    }
    if (patch.action === 'price' || patch.action === 'shorter_about' || patch.action === 'warmer' || patch.action === 'cooler' || patch.action === 'bolder' || patch.action === 'quieter' || patch.action === 'new_mark') {
      return { kind: 'command', command: { type: patch.action } }
    }
    return null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
