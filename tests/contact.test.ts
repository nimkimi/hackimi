import assert from 'node:assert/strict'
import { once } from 'node:events'
import { type AddressInfo, createServer } from 'node:net'
import { after, before, beforeEach, test } from 'node:test'
import { POST } from '../api/contact.ts'

/** Stands in for the mail server: keeps what it is given, and sends nothing on. */
const mail = { received: '', broken: false }
const server = createServer((socket) => {
  let inMessage = false
  const say = (line: string) => socket.write(`${line}\r\n`)
  say('220 test')
  socket.on('error', () => undefined)
  socket.on('data', (data) => {
    mail.received += data
    if (inMessage) {
      if (!String(data).endsWith('\r\n.\r\n')) return
      inMessage = false
      return say('250 ok')
    }
    if (/^EHLO/.test(String(data))) return say('250-test\r\n250 AUTH PLAIN')
    if (/^AUTH/.test(String(data))) return say(mail.broken ? '535 no' : '235 ok')
    if (/^DATA/.test(String(data))) inMessage = true
    say(inMessage ? '354 go on' : '250 ok')
  })
})

before(async () => {
  await once(server.listen(0), 'listening')
  Object.assign(process.env, {
    NODEMAILER_EMAIL: 'site@example.com',
    NODEMAILER_PASSWORD: 'secret',
    NODEMAILER_HOST: 'localhost',
    NODEMAILER_PORT: String((server.address() as AddressInfo).port),
    NODEMAILER_SECURE: 'false',
  })
})
beforeEach(() => Object.assign(mail, { received: '', broken: false }))
after(() => server.close())

const filled = { name: 'Kari', email: 'kari@example.com', subject: 'A role', message: 'Hello there' }
async function submit(fields: Record<string, string>, origin = 'https://hackimi.dev') {
  const request = { method: 'POST', headers: { origin }, body: new URLSearchParams(fields) }
  const reply = await POST(new Request('https://hackimi.dev/api/contact', request))
  return { status: reply.status, to: reply.headers.get('location') }
}

test('sends the message to Nima, and nothing to the visitor', async () => {
  assert.deepEqual(await submit(filled), { status: 303, to: '/contact#sent' })
  assert.deepEqual(mail.received.match(/RCPT TO:<.*?>/g), ['RCPT TO:<nima@hackimi.dev>'])
  assert.match(mail.received, /Reply-To: Kari <kari@example\.com>/)
  assert.match(mail.received, /Subject: A role/)
  assert.match(mail.received, /Hello there/)
})

test('says so when the mail server refuses', async (t) => {
  t.mock.method(console, 'error', () => undefined)
  mail.broken = true
  assert.equal((await submit(filled)).to, '/contact#not-sent')
})

test('sends nothing when a field is empty, too long or not an address', async () => {
  for (const wrong of [{ name: ' ' }, { subject: 'x'.repeat(121) }, { message: 'x'.repeat(5001) }, { email: 'kari' }]) {
    assert.equal((await submit({ ...filled, ...wrong })).to, '/contact#not-sent')
  }
  assert.equal(mail.received, '')
})

test('sends nothing for a robot that fills in the hidden field', async () => {
  assert.equal((await submit({ ...filled, website: 'https://spam.example' })).to, '/contact#sent')
  assert.equal(mail.received, '')
})

test('refuses a form on another site', async () => {
  assert.equal((await submit(filled, 'https://spam.example')).status, 403)
  assert.equal(mail.received, '')
})
