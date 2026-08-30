import { NextRequest, NextResponse } from 'next/server';
import {
  welcomeEmail,
  inquiryReceived,
  appointmentConfirmed,
  verificationApproved,
  verificationRejected,
  newContactSubmission,
  subscriptionUpgraded,
} from '@/lib/emails/templates';

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.EMAIL_FROM ?? 'Rwanda Prop <noreply@rwandaprop.rw>';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rwandaprop.rw';

type EmailType =
  | 'welcome'
  | 'inquiry_received'
  | 'appointment_confirmed'
  | 'verification_approved'
  | 'verification_rejected'
  | 'new_contact_submission'
  | 'subscription_upgraded';

interface EmailPayload {
  type: EmailType;
  to: string;
  // Template-specific params
  name?: string;
  agentName?: string;
  propertyTitle?: string;
  senderName?: string;
  date?: string;
  time?: string;
  reason?: string;
  subject?: string;
  planName?: string;
}

function generateEmail(type: EmailType, params: EmailPayload) {
  switch (type) {
    case 'welcome':
      return welcomeEmail(params.name ?? 'there');
    case 'inquiry_received':
      return inquiryReceived(params.agentName ?? '', params.propertyTitle ?? '', params.senderName ?? '');
    case 'appointment_confirmed':
      return appointmentConfirmed(params.name ?? '', params.propertyTitle ?? '', params.date ?? '', params.time ?? '');
    case 'verification_approved':
      return verificationApproved(params.name ?? '');
    case 'verification_rejected':
      return verificationRejected(params.name ?? '', params.reason ?? '');
    case 'new_contact_submission':
      return newContactSubmission('Admin', params.senderName ?? '', params.subject ?? '');
    case 'subscription_upgraded':
      return subscriptionUpgraded(params.name ?? '', params.planName ?? '');
    default:
      return { subject: '', html: '' };
  }
}

/**
 * POST /api/emails/send
 * Body: EmailPayload
 *
 * When RESEND_API_KEY is configured:
 *   - Sends the email via Resend API
 *
 * Local / pre-Resend mode:
 *   - Logs the email to console (for development testing)
 *   - Returns success so the app flow isn't blocked
 */
export async function POST(req: NextRequest) {
  try {
    const payload: EmailPayload = await req.json();

    if (!payload.type || !payload.to) {
      return NextResponse.json({ error: 'type and to are required' }, { status: 400 });
    }

    const { subject, html } = generateEmail(payload.type, payload);

    if (!subject || !html) {
      return NextResponse.json({ error: 'Unknown email type' }, { status: 400 });
    }

    // ── Resend mode: send via Resend API ──────────────────────────────────
    if (RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [payload.to],
          subject,
          html,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error('[emails] Resend error:', err);
        return NextResponse.json({ error: `Email send failed: ${err}` }, { status: 502 });
      }

      return NextResponse.json({ success: true, mode: 'resend' });
    }

    // ── Local / pre-Resend mode: log to console ───────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`[emails] LOCAL MODE — Email not actually sent`);
    console.log(`  To:      ${payload.to}`);
    console.log(`  Subject: ${subject}`);
    console.log(`  Type:    ${payload.type}`);
    console.log(`  Params:  ${JSON.stringify({ ...payload, to: undefined }, null, 2)}`);
    console.log('═══════════════════════════════════════════════════════════');

    return NextResponse.json({ success: true, mode: 'local' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
