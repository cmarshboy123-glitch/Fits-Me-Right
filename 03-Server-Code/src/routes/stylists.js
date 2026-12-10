import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { sendMail } from '../lib/mailer.js'
import { ownerEmails, requireOwner } from '../lib/owner.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { requireUser } from '../middleware/requireUser.js'

// Stylists: people with an account who apply to help shoppers "dress for their body type". A profile stays
// hidden until the owner approves it. A shopper asks an approved stylist for a consultation with a short brief
// and agrees to share their looks, purchases and wishlist (never their own styling notes) while it is active.
// The stylist writes notes back. Nothing here takes or records payment: stylists say in their own profile
// whether they charge and arrange it themselves. The site's /stylists pages and the Privacy page describe this.

// Kept in step with the site (src/data/stylists.js and the Fit Guide's body types).
export const SPECIALTIES = ['Everyday wardrobe', 'Workwear', 'Weddings & events', 'Black tie', 'Capsule wardrobe', 'Plus size', 'Petite', 'Tall', 'Menswear', 'Tailoring', 'Thrift & vintage', 'Styling on a budget', 'Travel packing']
export const BODY_TYPES = {
  Women: ['Straight', 'Curvy', 'Athletic', 'Petite', 'Tall', 'Plus'],
  Men: ['Slim', 'Balanced', 'Athletic', 'Broad', 'Big & Tall', 'Short'],
}
const ALL_BODY_TYPES = [...new Set(Object.values(BODY_TYPES).flat())]
const DRESSES = ['Women', 'Men']
const BUDGETS = ['', 'budget', 'treat', 'splurge']
const OCCASIONS = ['', 'Everyday', 'Work', 'Weekend', 'Date night', 'Wedding guest', 'Black tie', 'Travel', 'Other']
const STATUSES = ['pending', 'approved', 'paused', 'declined']
const OPEN = ['requested', 'active']
const MAX_OPEN_PER_SHOPPER = 3
const MAX_NOTES = 200
const MAX_PIECES = 8

const siteUrl = () => (process.env.APP_URL || 'https://fitsmeright.com').replace(/\/$/, '')

// ---- small checks -------------------------------------------------------------------------------------------
class Invalid extends Error {
  constructor(message, field) {
    super(message)
    this.field = field
  }
}
const text = (value, { max, field, label, required = false }) => {
  const clean = typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim() : ''
  if (required && !clean) throw new Invalid(`Please fill in ${label}.`, field)
  if (clean.length > max) throw new Invalid(`${label[0].toUpperCase()}${label.slice(1)} can be at most ${max} characters.`, field)
  return clean
}
const pick = (values, allowed, { max = allowed.length } = {}) => (Array.isArray(values) ? [...new Set(values.filter((value) => allowed.includes(value)))].slice(0, max) : [])
const webAddress = (value) => {
  const clean = text(value, { max: 200, field: 'website', label: 'the website' })
  if (!clean) return null
  try {
    const url = new URL(/^https?:\/\//i.test(clean) ? clean : `https://${clean}`)
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.')) throw new Error()
    return url.toString()
  } catch {
    throw new Invalid('That website address doesn’t look right.', 'website')
  }
}
const send = (res, error, next) => (error instanceof Invalid ? res.status(400).json({ error: error.message, field: error.field }) : next(error))
const idOf = (value) => (/^\d{1,9}$/.test(String(value)) ? Number(value) : null)
// Emails are a courtesy: a failure to send never stops the action itself.
const notify = (message) => sendMail(message).catch((error) => console.error('Email not sent:', error.message))

function cleanProfile(body) {
  const dresses = pick(body?.dresses, DRESSES)
  if (!dresses.length) throw new Invalid('Choose who you dress: women, men or both.', 'dresses')
  const specialties = pick(body?.specialties, SPECIALTIES, { max: 6 })
  if (!specialties.length) throw new Invalid('Choose at least one specialty.', 'specialties')
  return {
    displayName: text(body?.displayName, { max: 60, field: 'displayName', label: 'your name', required: true }),
    bio: text(body?.bio, { max: 1200, field: 'bio', label: 'your introduction', required: true }),
    specialties,
    bodyTypes: pick(body?.bodyTypes, ALL_BODY_TYPES),
    dresses,
    location: text(body?.location, { max: 80, field: 'location', label: 'the location' }) || null,
    website: webAddress(body?.website),
    pricingNote: text(body?.pricingNote, { max: 300, field: 'pricingNote', label: 'the note on pricing' }) || null,
    acceptingNew: body?.acceptingNew !== false,
  }
}

function cleanBrief(body) {
  const dresses = pick([body?.dresses], DRESSES)[0] || ''
  const bodyType = ALL_BODY_TYPES.includes(body?.bodyType) ? body.bodyType : ''
  return {
    name: text(body?.name, { max: 40, field: 'name', label: 'the name to use', required: true }),
    dresses,
    bodyType,
    sizes: text(body?.sizes, { max: 160, field: 'sizes', label: 'your sizes' }),
    preferences: text(body?.preferences, { max: 1000, field: 'preferences', label: 'your style preferences' }),
    budget: BUDGETS.includes(body?.budget) ? body.budget : '',
    occasion: OCCASIONS.includes(body?.occasion) ? body.occasion : '',
    goal: text(body?.goal, { max: 1000, field: 'goal', label: 'what you’d like help with', required: true }),
  }
}

// Short snapshots of catalogue items a stylist suggests. Only plain fields, and only https store links.
function cleanPieces(value) {
  if (!Array.isArray(value)) return []
  return value.slice(0, MAX_PIECES).flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const str = (key, max) => (typeof item[key] === 'string' ? item[key].slice(0, max) : undefined)
    const productUrl = str('productUrl', 600)
    if (!productUrl || !/^https:\/\//i.test(productUrl)) return []
    const imageUrl = str('imageUrl', 600)
    return [{
      id: typeof item.id === 'number' || typeof item.id === 'string' ? String(item.id).slice(0, 80) : productUrl,
      name: str('name', 200) || 'Suggested piece',
      vendor: str('vendor', 80),
      brand: str('brand', 80),
      price: typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : undefined,
      currency: str('currency', 3),
      imageUrl: imageUrl && /^https?:\/\//i.test(imageUrl) ? imageUrl : imageUrl?.startsWith('/assets/') ? imageUrl : undefined,
      productUrl,
      verifiedAt: str('verifiedAt', 30),
      category: str('category', 40),
      color: str('color', 40),
      gender: str('gender', 20),
    }]
  })
}

// What shoppers may see of a stylist. Never the email address.
const publicProfile = (profile) => ({
  id: profile.id,
  displayName: profile.displayName,
  bio: profile.bio,
  specialties: profile.specialties,
  bodyTypes: profile.bodyTypes,
  dresses: profile.dresses,
  location: profile.location,
  website: profile.website,
  pricingNote: profile.pricingNote,
  acceptingNew: profile.acceptingNew,
  since: profile.approvedAt,
})
const ownProfile = (profile) => ({ ...publicProfile(profile), status: profile.status, reviewNote: profile.reviewNote, createdAt: profile.createdAt })
const noteOut = (note) => ({ id: note.id, title: note.title, text: note.text, occasion: note.occasion, pieces: note.pieces || [], createdAt: note.createdAt })
// The parts of a Look Book a shopper shares with their stylist: never their own styling notes.
const sharedLookBook = (lookBook) => ({
  looks: Array.isArray(lookBook?.looks) ? lookBook.looks : [],
  purchases: Array.isArray(lookBook?.purchases) ? lookBook.purchases : [],
  wishlist: Array.isArray(lookBook?.wishlist) ? lookBook.wishlist : [],
})

const requests = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, key: (req) => `consult:${req.user?.id || req.ip}` })
const writes = rateLimit({ windowMs: 15 * 60 * 1000, max: 60, key: (req) => `stylist:${req.user?.id || req.ip}` })

// ---- public directory: /api/stylists ------------------------------------------------------------------------
export const stylistsRouter = Router()

stylistsRouter.get('/', async (req, res, next) => {
  try {
    const profiles = await prisma.stylistProfile.findMany({ where: { status: 'approved' }, orderBy: { approvedAt: 'asc' } })
    res.json({ stylists: profiles.map(publicProfile) })
  } catch (error) {
    next(error)
  }
})

stylistsRouter.get('/:id', async (req, res, next) => {
  try {
    const id = idOf(req.params.id)
    const profile = id ? await prisma.stylistProfile.findUnique({ where: { id } }) : null
    if (!profile || profile.status !== 'approved') return res.status(404).json({ error: 'That stylist isn’t listed.' })
    res.json({ stylist: publicProfile(profile) })
  } catch (error) {
    next(error)
  }
})

// ---- the stylist's own side: /api/stylist -------------------------------------------------------------------
export const stylistRouter = Router()
stylistRouter.use(requireUser)

stylistRouter.get('/me', async (req, res, next) => {
  try {
    const profile = await prisma.stylistProfile.findUnique({ where: { userId: req.user.id } })
    res.json({ profile: profile ? ownProfile(profile) : null })
  } catch (error) {
    next(error)
  }
})

// Apply (first time) or update the profile. A declined application goes back to the owner when edited.
stylistRouter.put('/me', writes, async (req, res, next) => {
  try {
    const data = cleanProfile(req.body)
    const existing = await prisma.stylistProfile.findUnique({ where: { userId: req.user.id } })
    const profile = existing
      ? await prisma.stylistProfile.update({ where: { id: existing.id }, data: { ...data, ...(existing.status === 'declined' ? { status: 'pending', reviewNote: null } : {}) } })
      : await prisma.stylistProfile.create({ data: { ...data, userId: req.user.id } })
    if (!existing || existing.status === 'declined') {
      const owners = ownerEmails()
      if (owners.length) {
        notify({
          to: owners.join(', '),
          subject: `New stylist application: ${profile.displayName}`,
          text: `${profile.displayName} has applied to be a stylist on Fits Me Right.\n\nReview it here (sign in with your owner account): ${siteUrl()}/owner/stylists\n\nIt stays hidden from shoppers until you approve it.`,
        })
      }
    }
    res.json({ profile: ownProfile(profile) })
  } catch (error) {
    send(res, error, next)
  }
})

// Stop being a stylist: ends every open consultation (sharing stops) and removes the profile and its notes.
stylistRouter.delete('/me', async (req, res, next) => {
  try {
    await prisma.stylistProfile.deleteMany({ where: { userId: req.user.id } })
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

async function myProfile(req, res) {
  const profile = await prisma.stylistProfile.findUnique({ where: { userId: req.user.id } })
  if (!profile) {
    res.status(404).json({ error: 'You don’t have a stylist profile.' })
    return null
  }
  return profile
}

async function myClient(req, res, profile) {
  const id = idOf(req.params.id)
  const consultation = id ? await prisma.consultation.findUnique({ where: { id }, include: { shopper: true, notes: { orderBy: { createdAt: 'desc' } } } }) : null
  if (!consultation || consultation.stylistId !== profile.id) {
    res.status(404).json({ error: 'That consultation isn’t yours.' })
    return null
  }
  return consultation
}

const clientOut = (consultation, { withLookBook = false } = {}) => ({
  id: consultation.id,
  status: consultation.status,
  brief: consultation.brief,
  createdAt: consultation.createdAt,
  sharedAt: consultation.sharedAt,
  endedAt: consultation.endedAt,
  endedBy: consultation.endedBy,
  noteCount: consultation.notes?.length ?? consultation._count?.notes ?? 0,
  ...(withLookBook ? {
    notes: (consultation.notes || []).map(noteOut),
    // Only while the consultation is active: once it ends, the stylist sees the brief and their notes, nothing else.
    lookBook: consultation.status === 'active' ? sharedLookBook(consultation.shopper?.lookBook) : null,
    lookBookUpdatedAt: consultation.status === 'active' ? consultation.shopper?.lookBookUpdatedAt : null,
  } : {}),
})

stylistRouter.get('/clients', async (req, res, next) => {
  try {
    const profile = await myProfile(req, res)
    if (!profile) return
    const consultations = await prisma.consultation.findMany({ where: { stylistId: profile.id }, orderBy: { updatedAt: 'desc' }, include: { _count: { select: { notes: true } } } })
    res.json({ clients: consultations.map((consultation) => clientOut(consultation)) })
  } catch (error) {
    next(error)
  }
})

stylistRouter.get('/clients/:id', async (req, res, next) => {
  try {
    const profile = await myProfile(req, res)
    if (!profile) return
    const consultation = await myClient(req, res, profile)
    if (!consultation) return
    res.json({ client: clientOut(consultation, { withLookBook: true }) })
  } catch (error) {
    next(error)
  }
})

const shopperName = (consultation) => consultation.brief?.name || 'your client'

stylistRouter.post('/clients/:id/:action(accept|decline|end)', writes, async (req, res, next) => {
  try {
    const profile = await myProfile(req, res)
    if (!profile) return
    const consultation = await myClient(req, res, profile)
    if (!consultation) return
    const { action } = req.params
    if (action !== 'end' && consultation.status !== 'requested') return res.status(409).json({ error: 'This request has already been answered.' })
    if (action === 'accept' && profile.status !== 'approved') return res.status(409).json({ error: 'Your profile needs to be approved before you can take on clients.' })
    if (action === 'end' && !OPEN.includes(consultation.status)) return res.status(409).json({ error: 'This consultation has already ended.' })
    const now = new Date()
    const data = action === 'accept' ? { status: 'active', sharedAt: now } : action === 'decline' ? { status: 'declined', endedAt: now, endedBy: 'stylist' } : { status: 'ended', endedAt: now, endedBy: 'stylist' }
    const updated = await prisma.consultation.update({ where: { id: consultation.id }, data, include: { notes: { orderBy: { createdAt: 'desc' } }, shopper: true } })
    const words = {
      accept: [`${profile.displayName} accepted your styling request`, `${profile.displayName} accepted your request and can now see the looks, purchases and wishlist you agreed to share. Their notes will appear in your Look Book under Styling advice.`],
      decline: [`${profile.displayName} can’t take your styling request`, `${profile.displayName} isn’t able to take on your request right now. Nothing from your Look Book was shared. You can ask another stylist from the stylists page.`],
      end: [`${profile.displayName} has ended your consultation`, `${profile.displayName} has ended your consultation, so they can no longer see your Look Book. Their notes stay in your Look Book under Styling advice.`],
    }[action]
    notify({ to: consultation.shopper.email, subject: words[0], text: `${words[1]}\n\n${siteUrl()}/look-book?tab=advice` })
    res.json({ client: clientOut(updated, { withLookBook: true }) })
  } catch (error) {
    next(error)
  }
})

stylistRouter.post('/clients/:id/notes', writes, async (req, res, next) => {
  try {
    const profile = await myProfile(req, res)
    if (!profile) return
    const consultation = await myClient(req, res, profile)
    if (!consultation) return
    if (consultation.status !== 'active') return res.status(409).json({ error: 'You can write notes only while the consultation is active.' })
    if (consultation.notes.length >= MAX_NOTES) return res.status(409).json({ error: 'This consultation has reached the most notes it can hold.' })
    const note = await prisma.stylistNote.create({
      data: {
        consultationId: consultation.id,
        title: text(req.body?.title, { max: 80, field: 'title', label: 'the title' }) || null,
        text: text(req.body?.text, { max: 2000, field: 'text', label: 'the advice', required: true }),
        occasion: OCCASIONS.includes(req.body?.occasion) && req.body.occasion ? req.body.occasion : null,
        pieces: cleanPieces(req.body?.pieces),
      },
    })
    await prisma.consultation.update({ where: { id: consultation.id }, data: { updatedAt: new Date() } })
    notify({ to: consultation.shopper.email, subject: `New styling advice from ${profile.displayName}`, text: `${profile.displayName} left you a note${note.title ? `: “${note.title}”` : ''}.\n\nRead it in your Look Book: ${siteUrl()}/look-book?tab=advice` })
    res.status(201).json({ note: noteOut(note) })
  } catch (error) {
    send(res, error, next)
  }
})

stylistRouter.delete('/clients/:id/notes/:noteId', async (req, res, next) => {
  try {
    const profile = await myProfile(req, res)
    if (!profile) return
    const consultation = await myClient(req, res, profile)
    if (!consultation) return
    const noteId = idOf(req.params.noteId)
    const { count } = await prisma.stylistNote.deleteMany({ where: { id: noteId ?? -1, consultationId: consultation.id } })
    if (!count) return res.status(404).json({ error: 'That note isn’t here.' })
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

// ---- the shopper's side: /api/consultations -----------------------------------------------------------------
export const consultationsRouter = Router()
consultationsRouter.use(requireUser)

const consultationOut = (consultation) => ({
  id: consultation.id,
  status: consultation.status,
  brief: consultation.brief,
  createdAt: consultation.createdAt,
  sharedAt: consultation.sharedAt,
  endedAt: consultation.endedAt,
  endedBy: consultation.endedBy,
  stylist: consultation.stylist ? { id: consultation.stylist.id, displayName: consultation.stylist.displayName, listed: consultation.stylist.status === 'approved' } : null,
  notes: (consultation.notes || []).map(noteOut),
})

consultationsRouter.get('/', async (req, res, next) => {
  try {
    const consultations = await prisma.consultation.findMany({ where: { shopperId: req.user.id }, orderBy: { createdAt: 'desc' }, include: { stylist: true, notes: { orderBy: { createdAt: 'desc' } } } })
    res.json({ consultations: consultations.map(consultationOut) })
  } catch (error) {
    next(error)
  }
})

consultationsRouter.post('/', requests, async (req, res, next) => {
  try {
    if (req.body?.share !== true) return res.status(400).json({ error: 'Please agree to share your looks, purchases and wishlist with the stylist.', field: 'share' })
    const stylistId = idOf(req.body?.stylistId)
    const stylist = stylistId ? await prisma.stylistProfile.findUnique({ where: { id: stylistId }, include: { user: true } }) : null
    if (!stylist || stylist.status !== 'approved') return res.status(404).json({ error: 'That stylist isn’t listed.' })
    if (!stylist.acceptingNew) return res.status(409).json({ error: `${stylist.displayName} isn’t taking new clients right now.` })
    if (stylist.userId === req.user.id) return res.status(400).json({ error: 'You can’t book yourself.' })
    const brief = cleanBrief(req.body?.brief)
    const open = await prisma.consultation.findMany({ where: { shopperId: req.user.id, status: { in: OPEN } } })
    if (open.some((consultation) => consultation.stylistId === stylist.id)) return res.status(409).json({ error: `You already have an open request with ${stylist.displayName}.` })
    if (open.length >= MAX_OPEN_PER_SHOPPER) return res.status(409).json({ error: `You can have up to ${MAX_OPEN_PER_SHOPPER} open requests at a time. End one in your Look Book first.` })
    const consultation = await prisma.consultation.create({ data: { shopperId: req.user.id, stylistId: stylist.id, brief }, include: { stylist: true, notes: true } })
    notify({
      to: stylist.user.email,
      subject: `New styling request from ${brief.name}`,
      text: `${brief.name} would like your help${brief.occasion ? ` (${brief.occasion.toLowerCase()})` : ''}.\n\n“${brief.goal}”\n\nAccept or decline it here: ${siteUrl()}/stylist\n\nTheir Look Book is shared with you only once you accept.`,
    })
    res.status(201).json({ consultation: consultationOut(consultation) })
  } catch (error) {
    send(res, error, next)
  }
})

async function myConsultation(req, res) {
  const id = idOf(req.params.id)
  const consultation = id ? await prisma.consultation.findUnique({ where: { id }, include: { stylist: { include: { user: true } }, notes: { orderBy: { createdAt: 'desc' } } } }) : null
  if (!consultation || consultation.shopperId !== req.user.id) {
    res.status(404).json({ error: 'That consultation isn’t yours.' })
    return null
  }
  return consultation
}

// The shopper can update their brief while the consultation is open (the stylist sees the latest version).
consultationsRouter.put('/:id/brief', writes, async (req, res, next) => {
  try {
    const consultation = await myConsultation(req, res)
    if (!consultation) return
    if (!OPEN.includes(consultation.status)) return res.status(409).json({ error: 'This consultation has ended.' })
    const updated = await prisma.consultation.update({ where: { id: consultation.id }, data: { brief: cleanBrief(req.body?.brief) }, include: { stylist: true, notes: { orderBy: { createdAt: 'desc' } } } })
    res.json({ consultation: consultationOut(updated) })
  } catch (error) {
    send(res, error, next)
  }
})

// Withdraw a request or stop sharing. Takes effect at once; the stylist's notes stay with the shopper.
consultationsRouter.post('/:id/end', async (req, res, next) => {
  try {
    const consultation = await myConsultation(req, res)
    if (!consultation) return
    if (!OPEN.includes(consultation.status)) return res.status(409).json({ error: 'This consultation has already ended.' })
    const updated = await prisma.consultation.update({ where: { id: consultation.id }, data: { status: 'ended', endedAt: new Date(), endedBy: 'shopper' }, include: { stylist: true, notes: { orderBy: { createdAt: 'desc' } } } })
    if (consultation.status === 'active') {
      notify({ to: consultation.stylist.user.email, subject: `${shopperName(consultation)} has ended your consultation`, text: `${shopperName(consultation)} has ended the consultation, so their Look Book is no longer shared with you.\n\n${siteUrl()}/stylist` })
    }
    res.json({ consultation: consultationOut(updated) })
  } catch (error) {
    next(error)
  }
})

// ---- the owner's review: /api/owner/stylists ----------------------------------------------------------------
export const ownerRouter = Router()
ownerRouter.use(requireUser, requireOwner)

ownerRouter.get('/stylists', async (req, res, next) => {
  try {
    const profiles = await prisma.stylistProfile.findMany({ orderBy: { createdAt: 'desc' }, include: { user: { select: { email: true } }, _count: { select: { consultations: true } } } })
    res.json({ stylists: profiles.map((profile) => ({ ...ownProfile(profile), email: profile.user.email, consultations: profile._count.consultations })) })
  } catch (error) {
    next(error)
  }
})

ownerRouter.post('/stylists/:id/status', async (req, res, next) => {
  try {
    const id = idOf(req.params.id)
    const status = req.body?.status
    if (!STATUSES.includes(status) || status === 'pending') return res.status(400).json({ error: 'Choose approve, pause or decline.' })
    const profile = id ? await prisma.stylistProfile.findUnique({ where: { id }, include: { user: true } }) : null
    if (!profile) return res.status(404).json({ error: 'That stylist isn’t here.' })
    const reviewNote = text(req.body?.note, { max: 500, field: 'note', label: 'the note' }) || null
    const updated = await prisma.stylistProfile.update({
      where: { id },
      data: { status, reviewNote, ...(status === 'approved' && !profile.approvedAt ? { approvedAt: new Date() } : {}) },
      include: { user: { select: { email: true } }, _count: { select: { consultations: true } } },
    })
    // Hiding a stylist (pause or decline) also stops every open consultation, so no Look Book stays shared.
    if (status !== 'approved') {
      await prisma.consultation.updateMany({ where: { stylistId: id, status: { in: OPEN } }, data: { status: 'ended', endedAt: new Date(), endedBy: 'owner' } })
    }
    if (status !== profile.status) {
      const message = {
        approved: ['Your stylist profile is live', `Your profile is now listed on Fits Me Right and shoppers can ask you for help.\n\n${siteUrl()}/stylist`],
        paused: ['Your stylist profile is paused', `Your profile has been hidden from shoppers for now${reviewNote ? `:\n\n${reviewNote}` : '.'}\n\nAny open consultations were ended. Reply to this email if you have questions.`],
        declined: ['About your stylist application', `Thank you for applying. We aren’t able to list your profile right now${reviewNote ? `:\n\n${reviewNote}` : '.'}\n\nYou can edit your profile and send it again from ${siteUrl()}/stylist`],
      }[status]
      notify({ to: profile.user.email, subject: message[0], text: message[1] })
    }
    res.json({ stylist: { ...ownProfile(updated), email: updated.user.email, consultations: updated._count.consultations } })
  } catch (error) {
    send(res, error, next)
  }
})
