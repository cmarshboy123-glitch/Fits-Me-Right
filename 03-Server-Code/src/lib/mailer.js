import nodemailer from 'nodemailer'

// Sends every email: password reset links, stylist and order updates, and promotional emails. Configure with SMTP_URL, for example
// smtps://user:app-password@smtp.gmail.com:465 for a Google Workspace mailbox, or the SMTP address any
// email provider gives you, and MAIL_FROM (the address the email comes from).
// Without SMTP_URL: in development the email is printed to this server's console so the flow can be tested;
// in production password reset reports that email isn't set up, and nothing is sent.
const transport = process.env.SMTP_URL ? nodemailer.createTransport(process.env.SMTP_URL) : null
export const emailConfigured = Boolean(transport)
const isProduction = process.env.NODE_ENV === 'production'

// `headers` is only for promotional emails (their unsubscribe button).
export async function sendMail({ to, subject, text, headers }) {
  if (transport) {
    await transport.sendMail({ from: process.env.MAIL_FROM || 'Fits Me Right <hello@fitsmeright.com>', to, subject, text, headers })
    return true
  }
  if (!isProduction) {
    console.log(`\n[dev email, not sent] To: ${to}\nSubject: ${subject}\n\n${text}\n`)
    return true
  }
  return false
}
