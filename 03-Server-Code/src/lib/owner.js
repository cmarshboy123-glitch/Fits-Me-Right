// The site owner (or owners) are the accounts whose email is listed in OWNER_EMAILS, a comma-separated Heroku
// config var. They can approve stylists on the site's /owner/stylists page after signing in normally.
// No list, no owner: approval is simply unavailable until it is set.
const owners = () => (process.env.OWNER_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean)

export const ownerEmails = owners
export const isOwner = (user) => Boolean(user?.email) && owners().includes(user.email.toLowerCase())

export function requireOwner(req, res, next) {
  if (!isOwner(req.user)) return res.status(403).json({ error: 'Only the site owner can do that.' })
  next()
}
