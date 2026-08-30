// ─── Email HTML Templates ─────────────────────────────────────────────────────
// Pure functions — no dependencies. Each returns a full HTML document.
// In production, swap these for React Email or MJML templates.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rwandaprop.rw';
const SITE_NAME = 'Rwanda Prop';

function wrap(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
    <div style="background:linear-gradient(135deg,#0f172a,#1e293b);padding:24px 32px;">
      <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">${SITE_NAME}</h1>
    </div>
    <div style="padding:32px;">
      <h2 style="margin:0 0 16px;color:#0f172a;font-size:18px;font-weight:600;">${title}</h2>
      ${body}
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:32px 0 16px;">
      <p style="margin:0;color:#94a3b8;font-size:12px;">
        This email was sent by <a href="${SITE_URL}" style="color:#3b82f6;">${SITE_NAME}</a>.
        <br>© ${new Date().getFullYear()} ${SITE_NAME}. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`;
}

// ─── Template: Welcome ────────────────────────────────────────────────────────
export function welcomeEmail(name: string): { subject: string; html: string } {
  return {
    subject: `Welcome to ${SITE_NAME}! 🏠`,
    html: wrap('Welcome aboard!', `
      <p style="color:#475569;font-size:14px;line-height:1.7;">Hi ${name},</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        Welcome to <strong>${SITE_NAME}</strong> — Rwanda&apos;s leading digital property marketplace.
        You can now browse, list, and manage properties across Kigali and beyond.
      </p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${SITE_URL}/buy" style="display:inline-block;padding:12px 28px;background:#3b82f6;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Start Browsing</a>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        If you have any questions, reply to this email or visit our <a href="${SITE_URL}/contact" style="color:#3b82f6;">contact page</a>.
      </p>
    `),
  };
}

// ─── Template: Inquiry Received ───────────────────────────────────────────────
export function inquiryReceived(agentName: string, propertyTitle: string, senderName: string): { subject: string; html: string } {
  return {
    subject: `New inquiry for "${propertyTitle}"`,
    html: wrap('New Property Inquiry', `
      <p style="color:#475569;font-size:14px;line-height:1.7;">Hi ${agentName},</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        <strong>${senderName}</strong> has sent an inquiry about your listing
        <strong>"${propertyTitle}"</strong>.
      </p>
      <div style="background:#f8fafc;border-radius:8px;padding:16px;margin:16px 0;">
        <p style="margin:0;color:#0f172a;font-size:14px;font-weight:600;">Property: ${propertyTitle}</p>
      </div>
      <div style="text-align:center;margin:24px 0;">
        <a href="${SITE_URL}/dashboard/messages" style="display:inline-block;padding:12px 28px;background:#3b82f6;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">View Messages</a>
      </div>
    `),
  };
}

// ─── Template: Appointment Confirmed ──────────────────────────────────────────
export function appointmentConfirmed(userName: string, propertyTitle: string, date: string, time: string): { subject: string; html: string } {
  return {
    subject: `Visit confirmed for "${propertyTitle}"`,
    html: wrap('Visit Scheduled!', `
      <p style="color:#475569;font-size:14px;line-height:1.7;">Hi ${userName},</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        Your property visit has been scheduled. Here are the details:
      </p>
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:16px;margin:16px 0;">
        <p style="margin:0 0 8px;color:#0f172a;font-size:14px;"><strong>Property:</strong> ${propertyTitle}</p>
        <p style="margin:0 0 8px;color:#0f172a;font-size:14px;"><strong>Date:</strong> ${date}</p>
        <p style="margin:0;color:#0f172a;font-size:14px;"><strong>Time:</strong> ${time}</p>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        Please arrive on time. If you need to reschedule, visit your dashboard.
      </p>
    `),
  };
}

// ─── Template: Verification Approved ──────────────────────────────────────────
export function verificationApproved(userName: string): { subject: string; html: string } {
  return {
    subject: 'Your account has been verified! ✅',
    html: wrap('Account Verified!', `
      <p style="color:#475569;font-size:14px;line-height:1.7;">Hi ${userName},</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        Great news! Your account has been verified. You now have a
        <strong>verified badge</strong> on your profile and can access all platform features.
      </p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${SITE_URL}/dashboard" style="display:inline-block;padding:12px 28px;background:#10b981;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Go to Dashboard</a>
      </div>
    `),
  };
}

// ─── Template: Verification Rejected ──────────────────────────────────────────
export function verificationRejected(userName: string, reason: string): { subject: string; html: string } {
  return {
    subject: 'Verification update — action needed',
    html: wrap('Verification Update', `
      <p style="color:#475569;font-size:14px;line-height:1.7;">Hi ${userName},</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        Unfortunately, your verification request could not be approved at this time.
      </p>
      <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px;margin:16px 0;">
        <p style="margin:0;color:#991b1b;font-size:14px;"><strong>Reason:</strong> ${reason}</p>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        Please review the feedback and resubmit your documents when ready.
      </p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${SITE_URL}/dashboard/verification" style="display:inline-block;padding:12px 28px;background:#3b82f6;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Resubmit Documents</a>
      </div>
    `),
  };
}

// ─── Template: New Contact Submission (Admin) ─────────────────────────────────
export function newContactSubmission(adminName: string, senderName: string, subject: string): { subject: string; html: string } {
  return {
    subject: `New contact from ${senderName}: "${subject}"`,
    html: wrap('New Contact Submission', `
      <p style="color:#475569;font-size:14px;line-height:1.7;">Hi ${adminName},</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        A new contact form submission has been received on ${SITE_NAME}.
      </p>
      <div style="background:#f8fafc;border-radius:8px;padding:16px;margin:16px 0;">
        <p style="margin:0 0 8px;color:#0f172a;font-size:14px;"><strong>From:</strong> ${senderName}</p>
        <p style="margin:0 0 8px;color:#0f172a;font-size:14px;"><strong>Subject:</strong> ${subject}</p>
      </div>
      <div style="text-align:center;margin:24px 0;">
        <a href="${SITE_URL}/admin/contacts" style="display:inline-block;padding:12px 28px;background:#3b82f6;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">View Contacts</a>
      </div>
    `),
  };
}

// ─── Template: Subscription Upgraded ──────────────────────────────────────────
export function subscriptionUpgraded(userName: string, planName: string): { subject: string; html: string } {
  return {
    subject: `You're now on the ${planName} plan! 🎉`,
    html: wrap('Plan Upgraded!', `
      <p style="color:#475569;font-size:14px;line-height:1.7;">Hi ${userName},</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;">
        Your subscription has been upgraded to the <strong>${planName}</strong> plan.
        You now have access to all ${planName} features!
      </p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${SITE_URL}/dashboard" style="display:inline-block;padding:12px 28px;background:#8b5cf6;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Explore Your New Features</a>
      </div>
    `),
  };
}
