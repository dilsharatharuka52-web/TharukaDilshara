interface Env {
  BREVO_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 3;

// Best-effort in-memory rate limit per isolate.
const hits = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function json(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get('content-type') ?? '';
  try {
    if (contentType.includes('application/json')) {
      return (await request.json()) as Record<string, unknown>;
    }
    const form = await request.formData();
    return Object.fromEntries(form.entries());
  } catch {
    return {};
  }
}

export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  const body = await readBody(request);
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const subject = String(body.subject ?? '').trim();
  const message = String(body.message ?? '').trim();
  const honeypot = String(body.website ?? '').trim();

  if (honeypot) {
    return json({ ok: true, message: 'Thanks! Your message has been sent.' });
  }

  if (name.length < 2 || name.length > 100) {
    return json({ ok: false, message: 'Please enter your name.' }, 400);
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return json({ ok: false, message: 'Please enter a valid email address.' }, 400);
  }
  if (subject.length < 2 || subject.length > 150) {
    return json({ ok: false, message: 'Please add a subject (2 to 150 characters).' }, 400);
  }
  if (message.length < 10 || message.length > 5000) {
    return json(
      { ok: false, message: 'Please write a message between 10 and 5000 characters.' },
      400,
    );
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (isRateLimited(ip)) {
    return json(
      { ok: false, message: 'Too many messages sent. Please wait a few minutes and try again.' },
      429,
    );
  }

  const apiKey = env.BREVO_API_KEY;
  const to = env.CONTACT_TO_EMAIL;
  const from = env.CONTACT_FROM_EMAIL;

  if (!apiKey || !to || !from) {
    return json(
      {
        ok: false,
        message: 'The contact form is not configured yet. Please send an email directly instead.',
      },
      503,
    );
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Website contact form', email: from },
        to: [{ email: to }],
        replyTo: { email, name },
        subject: `[Website contact] ${subject}`,
        textContent: `New message from the website contact form\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}\n`,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Brevo contact error', response.status, text);
      return json(
        { ok: false, message: 'Your message could not be sent right now. Please try again later.' },
        502,
      );
    }

    return json({
      ok: true,
      message: 'Thanks! Your message has been sent. I usually reply within two business days.',
    });
  } catch (error) {
    console.error('Brevo contact request failed', error);
    return json(
      { ok: false, message: 'We could not reach the contact service. Please try again later.' },
      502,
    );
  }
};
