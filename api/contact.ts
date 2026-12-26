// Sends the contact form to Nima as an email, then leads the visitor back to the page: to #sent or to #not-sent.
// It writes to nobody but Nima. A form that also answers the sender lets anyone mail strangers in his name.
import nodemailer from 'nodemailer'

/** The most letters each field may have. The form uses the same numbers. */
export const longest = { name: 100, email: 254, subject: 120, message: 5000 }

type Message = Record<keyof typeof longest, string>

/** The message, or nothing if a field is empty or too long, or the address is not one. */
function read(form: FormData): Message | undefined {
  const message = { name: '', email: '', subject: '', message: '' }
  for (const field of Object.keys(longest) as (keyof Message)[]) {
    message[field] = String(form.get(field) ?? '').trim()
    if (!message[field] || message[field].length > longest[field]) return
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email)) return message
}

async function send({ name, email, subject, message }: Message) {
  const env = process.env
  const port = Number(env.NODEMAILER_PORT || 465)
  const from = env.NODEMAILER_EMAIL
  if (!from || !env.NODEMAILER_PASSWORD) throw new Error('NODEMAILER_EMAIL and NODEMAILER_PASSWORD are not set')
  const server = nodemailer.createTransport({
    host: env.NODEMAILER_HOST || 'smtp.hostinger.com',
    port,
    secure: env.NODEMAILER_SECURE ? env.NODEMAILER_SECURE === 'true' : port === 465,
    auth: { user: from, pass: env.NODEMAILER_PASSWORD },
  })
  await server.sendMail({
    from: { name: env.NODEMAILER_NAME || 'Portfolio', address: from },
    to: 'nima@hackimi.dev',
    replyTo: { name, address: email },
    subject,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  })
}

export async function POST(request: Request) {
  const backTo = (part: string) => new Response(null, { status: 303, headers: { Location: `/contact#${part}` } })
  // A browser says where a form was sent from. Only this site's own form is let through.
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 })

  const form = await request.formData()
  if (form.get('website')) return backTo('sent') // Only a robot fills in the hidden field. It is not told.
  const message = read(form)
  if (!message) return backTo('not-sent')
  try {
    await send(message)
    return backTo('sent')
  } catch (error) {
    console.error('The contact form could not send its email', error)
    return backTo('not-sent')
  }
}
