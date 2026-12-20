interface Env {
  BREVO_API_KEY?: string;
  BREVO_LIST_ID?: string;
  BREVO_DOI_TEMPLATE_ID?: string;
  SITE_URL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

// Best-effort in-memory rate limit per isolate. Layer Cloudflare WAF / Turnstile
// on top for stronger protection if the form is abused.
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
  const email = String(body.email ?? '').trim().toLowerCase();
  const honeypot = String(body.website ?? '').trim();

  // Honeypot filled: silently accept so bots do not learn anything.
  if (honeypot) {
    return json({ ok: true, message: 'Check your inbox to confirm your subscription.' });
  }

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return json({ ok: false, message: 'Please enter a valid email address.' }, 400);
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (isRateLimited(ip)) {
    return json(
      { ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' },
      429,
    );
  }

  const apiKey = env.BREVO_API_KEY;
  const listId = Number(env.BREVO_LIST_ID);

  if (!apiKey || !Number.isFinite(listId) || listId <= 0) {
    return json(
      {
        ok: false,
        message: 'Newsletter signup is not configured yet. Please check back soon.',
      },
      503,
    );
  }

  const apiBase = 'https://api.brevo.com/v3';
  const headers = {
    'api-key': apiKey,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  try {
    const doiTemplateId = Number(env.BREVO_DOI_TEMPLATE_ID);
    let response: Response;

    if (Number.isFinite(doiTemplateId) && doiTemplateId > 0) {
      const origin = (env.SITE_URL ?? new URL(request.url).origin).replace(/\/+$/, '');
      response = await fetch(`${apiBase}/contacts/doubleOptinConfirmation`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email,
          templateId: doiTemplateId,
          includeListIds: [listId],
          redirectionUrl: `${origin}/?subscribed=1`,
        }),
      });
    } else {
      response = await fetch(`${apiBase}/contacts`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email,
          listIds: [listId],
          updateEnabled: false,
        }),
      });
    }

    if (response.ok) {
      return json({
        ok: true,
        message: Number.isFinite(doiTemplateId) && doiTemplateId > 0
          ? 'Check your inbox to confirm your subscription.'
          : 'You are subscribed. Thanks for joining!',
      });
    }

    const text = await response.text();

    // Brevo returns 400 with "duplicate_parameter" when the contact already exists.
    if (response.status === 400 && /duplicate|already exist/i.test(text)) {
      return json({
        ok: true,
        message: 'You are already on the list, or a confirmation email was already sent. Check your inbox.',
      });
    }

    console.error('Brevo subscribe error', response.status, text);
    return json(
      { ok: false, message: 'We could not complete your subscription right now. Please try again later.' },
      502,
    );
  } catch (error) {
    console.error('Brevo subscribe request failed', error);
    return json(
      { ok: false, message: 'We could not reach the subscription service. Please try again later.' },
      502,
    );
  }
};
