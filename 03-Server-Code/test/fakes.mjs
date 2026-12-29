// A tiny in-memory stand-in for the parts of Prisma the order and mailing rules use, and a pretend Stripe.
const same = (a, b) => (a instanceof Date && b instanceof Date ? a.getTime() === b.getTime() : a === b)
const matches = (row, where = {}) => Object.entries(where).every(([key, want]) => {
  const have = row[key] ?? null
  if (want && typeof want === 'object' && !(want instanceof Date)) {
    if ('in' in want) return want.in.includes(have)
    if ('gt' in want) return have !== null && have > want.gt
    if ('not' in want) return !same(have, want.not)
    if ('lt' in want) return have !== null && have < want.lt
    throw new Error(`fake db can't do ${JSON.stringify(want)}`)
  }
  if (want === undefined) throw new Error(`undefined in where: ${key}`)
  return same(have, want)
})
const copy = (row) => (row ? { ...row } : null)
const DEFAULTS = { order: { quoteVersion: 0, paidCents: 0, refundedCents: 0, stripeSessionId: null, stripePaymentId: null, attention: null } }
const UNIQUE = { order: ['reference', 'stripePaymentId'], subscriber: ['email', 'confirmTokenHash', 'unsubscribeToken'] }

export function fakeDb() {
  const table = (name) => {
    const rows = []
    let next = 1
    const checkUnique = (row) => { for (const key of UNIQUE[name] || []) if (row[key] != null && rows.some((other) => other !== row && other.id !== row.id && other[key] === row[key])) throw Object.assign(new Error(`unique ${name}.${key}`), { code: 'P2002' }) }
    const sorted = (list, orderBy) => {
      if (!orderBy) return list
      const [[key, way]] = Object.entries(orderBy)
      return [...list].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : a.id - b.id) * (way === 'desc' ? -1 : 1))
    }
    const api = {
      rows,
      create: async ({ data }) => { const row = { ...DEFAULTS[name], ...data, id: next++ }; checkUnique(row); rows.push(row); return copy(row) },
      createMany: async ({ data }) => { for (const item of data) await api.create({ data: item }) },
      findUnique: async ({ where }) => copy(rows.find((row) => matches(row, where))),
      findFirst: async ({ where, orderBy }) => copy(sorted(rows.filter((row) => matches(row, where)), orderBy)[0]),
      findMany: async ({ where, orderBy, take = Infinity } = {}) => sorted(rows.filter((row) => matches(row, where)), orderBy).slice(0, take).map(copy),
      count: async ({ where } = {}) => rows.filter((row) => matches(row, where)).length,
      updateMany: async ({ where, data }) => { const hit = rows.filter((row) => matches(row, where)); hit.forEach((row) => { checkUnique({ ...row, ...data }); Object.assign(row, data) }); return { count: hit.length } },
      update: async ({ where, data }) => { const row = rows.find((item) => matches(item, where)); if (!row) throw new Error('not found'); Object.assign(row, data); return copy(row) },
      deleteMany: async ({ where }) => { const hit = rows.filter((row) => matches(row, where)); hit.forEach((row) => rows.splice(rows.indexOf(row), 1)); return { count: hit.length } },
    }
    return api
  }
  return Object.fromEntries(['order', 'orderEvent', 'subscriber', 'campaign', 'campaignDelivery'].map((name) => [name, table(name)]))
}

export function fakeStripe() {
  const sessions = new Map()
  const keys = new Map()
  const stripe = {
    sessions,
    createSession: async (body, key) => {
      const sent = JSON.stringify(body)
      if (keys.has(key)) {
        if (keys.get(key).sent !== sent) throw new Error('same key, different request')
        return { ...sessions.get(keys.get(key).id) }
      }
      const id = `cs_${sessions.size + 1}`
      keys.set(key, { id, sent })
      sessions.set(id, {
        id, url: `https://pay.example/${id}`, expires_at: body.expires_at, status: 'open', payment_status: 'unpaid', payment_intent: null,
        client_reference_id: body.client_reference_id, metadata: Object.fromEntries(Object.entries(body.metadata).map(([name, value]) => [name, String(value)])),
        amount_total: body.line_items.reduce((sum, row) => sum + row.quantity * row.price_data.unit_amount, 0),
      })
      return { ...sessions.get(id) }
    },
    testMode: false,
    getSession: async (id) => { if (!sessions.has(id)) throw Object.assign(new Error('no such session'), { status: 404 }); return { ...sessions.get(id) } },
    expireSession: async (id) => { const session = sessions.get(id); if (session.status !== 'open') throw new Error('not open'); session.status = 'expired'; return { ...session } },
    // What happens on Stripe's page when the shopper pays.
    payOnPage: (id) => { const session = sessions.get(id); if (session.status !== 'open') throw new Error('page closed'); Object.assign(session, { status: 'complete', payment_status: 'paid', payment_intent: `pi_${id}` }); return { ...session } },
  }
  return stripe
}
