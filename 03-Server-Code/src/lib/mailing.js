import { conflict, email as cleanEmail, invalid, line, missing, text } from './input.js'

// Promotional emails, only to people who asked for them:
// 1. someone types their email and ticks the box; 2. we send one email asking them to confirm; 3. only after they
// confirm are they on the list. Every promotional email carries a working unsubscribe link and the business's postal
// address (US law, the CAN-SPAM Act, requires both), so nothing can be sent until MAIL_POSTAL_ADDRESS is set.
const CONFIRM_DAYS = 7
const DAY = 864e5

export function createMailing({ db, mail, postalAddress, siteUrl, apiUrl, newToken, hashToken, dailyLimit = 400, pause = () => Promise.resolve(), now = () => new Date() }) {
  const needAddress = () => { if (!postalAddress()) throw conflict('Set MAIL_POSTAL_ADDRESS on the server first: promotional emails must show a postal address (a PO box is fine).') }
  const footer = (token) => `\n\n--\nYou’re getting this because you asked for emails from Fits Me Right.\nUnsubscribe: ${siteUrl()}/email/unsubscribe#${token}\nFits Me Right, ${postalAddress()}`
  const message = (campaign, to, token) => ({
    to,
    subject: campaign.subject,
    text: `${campaign.body}${footer(token)}`,
    // Lets Gmail, Apple Mail and others show their own Unsubscribe button.
    headers: { 'List-Unsubscribe': `<${apiUrl()}/api/mailing/unsubscribe/${token}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  })
  const running = new Set()
  // Problems with our own mailbox, where the email certainly didn't leave: wrong password, no connection, or the
  // provider's sending limit. Those people keep their place. Anything less certain counts as failed, so nobody can
  // get the same email twice.
  const notSent = (error) => ['EAUTH', 'EDNS'].includes(error.code) || ['connect', 'getaddrinfo'].includes(error.syscall) || [421, 454].includes(error.responseCode) || /\b[45]\.4\.5\b|sending limit|quota/i.test(error.message || '')

  // Sends what is left of a campaign. Each person is claimed before their email goes out, so a restart in the
  // middle can skip someone but can never send them the same email twice.
  const work = async (id) => {
    if (running.has(id)) return
    running.add(id)
    try {
      for (;;) {
        const campaign = await db.campaign.findUnique({ where: { id } })
        if (campaign?.status !== 'sending' || !postalAddress()) return
        const today = await db.campaignDelivery.count({ where: { claimedAt: { gt: new Date(now().getTime() - DAY) } } })
        if (today >= dailyLimit) return
        const next = await db.campaignDelivery.findFirst({ where: { campaignId: id, status: 'waiting' }, orderBy: { id: 'asc' } })
        if (!next) {
          await db.campaign.updateMany({ where: { id, status: 'sending' }, data: { status: 'sent', sentAt: now() } })
          return
        }
        const { count } = await db.campaignDelivery.updateMany({ where: { id: next.id, status: 'waiting' }, data: { status: 'claimed', claimedAt: now() } })
        if (!count) continue
        const person = await db.subscriber.findUnique({ where: { id: next.subscriberId } })
        let status = 'skipped'
        if (person?.status === 'active') {
          try {
            status = (await mail(message(campaign, person.email, person.unsubscribeToken))) ? 'sent' : 'waiting'
          } catch (error) {
            console.error('Promotional email not sent:', error.message)
            status = notSent(error) ? 'waiting' : 'failed'
          }
        }
        await db.campaignDelivery.updateMany({ where: { id: next.id }, data: { status, ...(status === 'waiting' ? { claimedAt: null } : {}) } })
        // The mailbox itself isn't working: stop here. The hourly look carries on once it does.
        if (status === 'waiting') return
        await pause()
      }
    } finally {
      running.delete(id)
    }
  }
  const draft = (body) => ({
    subject: line(body?.subject, { max: 120, field: 'subject', label: 'the subject', required: true }),
    body: text(body?.body, { max: 10000, field: 'body', label: 'the email', required: true }),
  })
  const load = async (id) => {
    const campaign = await db.campaign.findUnique({ where: { id } })
    if (!campaign) throw missing('That email isn’t here.')
    return campaign
  }

  return {
    // Always answers the same way, so nobody can use the form to find out who is on the list.
    async subscribe(body) {
      const email = cleanEmail(body?.email)
      if (body?.agree !== true) throw invalid('Tick the box to say you’d like our emails.', 'agree')
      needAddress()
      const existing = await db.subscriber.findUnique({ where: { email } })
      if (existing?.status === 'active') return
      // One confirmation email per address per hour, so the form can't be used to flood someone.
      if (existing?.askedAt && now().getTime() - existing.askedAt.getTime() < 36e5) return
      const token = newToken()
      const data = { status: 'pending', confirmTokenHash: hashToken(token), askedAt: now(), confirmedAt: null }
      if (existing) await db.subscriber.update({ where: { email }, data })
      else {
        try {
          await db.subscriber.create({ data: { ...data, email, unsubscribeToken: newToken() } })
        } catch (error) {
          if (error.code === 'P2002') return // a double tap: the other one is sending the email
          throw error
        }
      }
      const sent = await Promise.resolve().then(() => mail({ to: email, subject: 'Please confirm: emails from Fits Me Right', text: `Someone (we hope you) asked for style ideas and offers from Fits Me Right at this address.\n\nTo say yes, open this link and press Confirm: ${siteUrl()}/email/confirm#${token}\n\nThe link works for ${CONFIRM_DAYS} days. If this wasn’t you, ignore this email and we won’t send any more.\n\nFits Me Right, ${postalAddress()}` })).catch((error) => { console.error('Confirmation email not sent:', error.message); return false })
      if (!sent) {
        // Let them try again straight away.
        await db.subscriber.update({ where: { email }, data: { askedAt: new Date(0) } })
        throw conflict('We couldn’t send the confirmation email just now. Please try again in a few minutes.')
      }
    },
    async confirm(token) {
      const person = typeof token === 'string' && token ? await db.subscriber.findUnique({ where: { confirmTokenHash: hashToken(token) } }) : null
      if (person?.status === 'active') return
      if (person?.status !== 'pending' || now().getTime() - person.askedAt.getTime() > CONFIRM_DAYS * DAY) throw missing('This link has run out. Sign up again and we’ll send a new one.')
      // Only if nothing changed meanwhile, so it can never undo an unsubscribe.
      const { count } = await db.subscriber.updateMany({ where: { id: person.id, status: 'pending', confirmTokenHash: person.confirmTokenHash }, data: { status: 'active', confirmedAt: now(), unsubscribedAt: null } })
      if (!count) throw missing('This link has run out. Sign up again and we’ll send a new one.')
    },
    // Works every time, signed out, with no questions asked.
    async unsubscribe(token) {
      if (typeof token !== 'string' || !token) throw missing('That unsubscribe link isn’t complete. Email us and we’ll take you off the list.')
      const { count } = await db.subscriber.updateMany({ where: { unsubscribeToken: token }, data: { status: 'unsubscribed', unsubscribedAt: now(), confirmTokenHash: null } })
      if (!count) throw missing('We couldn’t find that link. If you still get emails from us, reply to one and we’ll take you off the list.')
    },
    forget: (email) => db.subscriber.deleteMany({ where: { email } }),

    // ---- owner ----
    async overview() {
      const [active, campaigns] = await Promise.all([db.subscriber.count({ where: { status: 'active' } }), db.campaign.findMany({ orderBy: { createdAt: 'desc' }, take: 100 })])
      const counts = await Promise.all(campaigns.map(async ({ id }) => {
        const of = (status) => db.campaignDelivery.count({ where: { campaignId: id, status } })
        const [sent, waiting, failed] = await Promise.all([of('sent'), of('waiting'), of('failed')])
        return { sent, waiting, failed }
      }))
      return { active, ready: Boolean(postalAddress()), dailyLimit, campaigns: campaigns.map((campaign, index) => ({ ...campaign, ...counts[index] })) }
    },
    create: async (body) => db.campaign.create({ data: { ...draft(body), status: 'draft', createdAt: now() } }),
    async edit(id, body) {
      await load(id)
      const { count } = await db.campaign.updateMany({ where: { id, status: 'draft' }, data: draft(body) })
      if (!count) throw conflict('This email has already been sent, so it can’t be changed.')
      return load(id)
    },
    async remove(id) {
      const { count } = await db.campaign.deleteMany({ where: { id, status: 'draft' } })
      if (!count) throw conflict('Only a draft can be deleted.')
    },
    async test(id, to) {
      needAddress()
      const campaign = await load(id)
      if (!(await mail({ ...message(campaign, to, 'test'), headers: undefined, subject: `[Test] ${campaign.subject}` }))) throw conflict('Email isn’t set up on the server yet.')
    },
    // `expected` is the number the owner saw on the button; a different number means they should look again.
    async send(id, expected) {
      needAddress()
      await load(id)
      const people = await db.subscriber.findMany({ where: { status: 'active' }, select: { id: true } })
      if (!people.length) throw conflict('Nobody is on the list yet.')
      if (people.length !== expected) throw conflict(`The list now has ${people.length} ${people.length === 1 ? 'person' : 'people'}. Check and send again.`)
      const { count } = await db.campaign.updateMany({ where: { id, status: 'draft' }, data: { status: 'preparing' } })
      if (!count) throw conflict('This email has already been sent.')
      await db.campaignDelivery.createMany({ data: people.map((person) => ({ campaignId: id, subscriberId: person.id, status: 'waiting' })), skipDuplicates: true })
      // Unless Stop was pressed in the meantime.
      await db.campaign.updateMany({ where: { id, status: 'preparing' }, data: { status: 'sending' } })
      return load(id)
    },
    async stop(id) {
      const { count } = await db.campaign.updateMany({ where: { id, status: { in: ['preparing', 'sending'] } }, data: { status: 'stopped' } })
      if (!count) throw conflict('This email isn’t being sent.')
      return load(id)
    },
    work,
    // Carries on with anything unfinished: after a restart, or the next day once the daily limit allows.
    async resume() {
      for (const { id } of await db.campaign.findMany({ where: { status: 'sending' } })) await work(id)
    },
  }
}
