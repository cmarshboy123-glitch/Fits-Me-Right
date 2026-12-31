// Asks Claude (Anthropic's AI) one question and returns its answer as an object in the given shape.
// The key is a Heroku config var and never leaves this server. The package is loaded on the first question, so a
// server with its AI features switched off never touches it.
const MODEL = 'claude-opus-5-6'
// Heroku drops a request after 30 seconds, so give up before that and let the site use its own matching instead.
const TIMEOUT_MS = 24000

export function createClaude({ key, load = () => import('@anthropic-ai/sdk') }) {
  let client = null
  return async function ask({ system, prompt, schema }) {
    if (!client) {
      const { default: Anthropic } = await load()
      client = new Anthropic({ apiKey: key, timeout: TIMEOUT_MS, maxRetries: 0 })
    }
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 8000,
      // A quick sorting job with a shopper waiting. Raise this if the choices need more care.
      output_config: { effort: 'low', format: { type: 'json_schema', schema } },
      // If a safety check wrongly declines the question, Anthropic retries it on another of its models.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content: prompt }],
    })
    if (response.stop_reason !== 'end_turn') throw new Error(`no usable answer (${response.stop_reason})`)
    const text = response.content.filter((block) => block.type === 'text').at(-1)?.text
    return JSON.parse(text)
  }
}
