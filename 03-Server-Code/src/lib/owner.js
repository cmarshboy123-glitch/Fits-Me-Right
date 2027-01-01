// The site owner (or owners) are the accounts whose email is listed in OWNER_EMAILS, a comma-separated Heroku
// config var. They can approve stylists on the site's /owner/stylists page after signing in normally.
// No list, no owner: approval is simply unavailable until it is set.
const owners = () => (process.env.OWNER_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean)

export const ownerEmails = owners
const listed = (user) => Boolean(user?.email) && owners().includes(user.email.toLowerCase())
// Signing up doesn't prove an email address is yours, so being on the list isn't enough: the account must also have
// used a password link we emailed to that address (emailVerifiedAt). Otherwise a stranger could sign up as the owner.
export const isOwner = (user) => listed(user) && Boolean(user.emailVerifiedAt)
export const ownerUnproven = (user) => listed(user) && !user.emailVerifiedAt

export function requireOwner(req, res, next) {
  if (ownerUnproven(req.user)) return res.status(403).json({ error: 'First prove this email address is yours: sign out, choose “Forgotten your password?” and use the link we email you.' })
  if (!isOwner(req.user)) return res.status(403).json({ error: 'Only the site owner can do that.' })
  next()
}
