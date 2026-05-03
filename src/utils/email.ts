import { Resend } from 'resend';
import { env } from '../config/env';

const resend = new Resend(env.resendApiKey);

/**
 * Base email sender
 */
export const sendEmail = async (to: string, subject: string, body: string) => {
  // Mock for development
  if (!env.resendApiKey || env.resendApiKey === 're_123456789') {
    console.warn('RESEND_API_KEY is missing or default. Mocking email sending:');
    console.warn(`To: ${to}, Subject: ${subject}`);
    return;
  }

  try {
    const { data, error } = await resend.emails.send({
      from: `Plater <${env.senderEmail}>`,
      to: [to],
      subject,
      html: body,
    });

    if (error) {
      console.error('Error sending email via Resend:', error);
      throw new Error(error.message || 'Failed to send email');
    }

    return data;
  } catch (error) {
    console.error('Error sending email via Resend:', error);
    throw new Error('Failed to send email');
  }
};

/**
 * 🔥 Shared Email Template (reusable)
 */
const getBaseTemplate = (content: {
  title: string;
  subtitle: string;
  buttonText: string;
  buttonLink: string;
  footerNote?: string;
}) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>${content.title}</title>
  </head>

  <body style="margin:0; padding:0; background:#f8f9fa; font-family:Inter, Arial, sans-serif;">
    
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
      <tr>
        <td align="center">

          <!-- Card -->
          <table width="480" cellpadding="0" cellspacing="0"
            style="background:#ffffff; border-radius:16px; padding:32px; box-shadow:0 10px 30px rgba(0,0,0,0.06);">

            <!-- Logo -->
            <tr>
              <td align="center" style="padding-bottom:20px;">
                <img 
                  src="https://plater-assets.s3.ap-south-1.amazonaws.com/logos/Circular-favicon.png" 
                  alt="Plater"
                  width="40"
                  height="40"
                  style="border-radius:10px;"
                />
              </td>
            </tr>

            <!-- Title -->
            <tr>
              <td align="center" style="padding-bottom:12px;">
                <h1 style="margin:0; font-size:22px; color:#111; font-weight:700;">
                  ${content.title}
                </h1>
              </td>
            </tr>

            <!-- Subtitle -->
            <tr>
              <td align="center" style="padding-bottom:24px; font-size:14px; color:#555; line-height:1.6;">
                ${content.subtitle}
              </td>
            </tr>

            <!-- CTA -->
            <tr>
              <td align="center" style="padding-bottom:24px;">
                <a href="${content.buttonLink}"
                  style="background:#ff7a00; color:#fff; text-decoration:none;
                  padding:14px 28px; border-radius:10px;
                  font-size:14px; font-weight:600; display:inline-block;
                  box-shadow:0 6px 14px rgba(255,122,0,0.25);">
                  ${content.buttonText}
                </a>
              </td>
            </tr>

            <!-- Expiry -->
            <tr>
              <td align="center" style="font-size:12px; color:#888; padding-bottom:20px;">
                This link expires in 15 minutes.
              </td>
            </tr>

            <!-- Divider -->
            <tr>
              <td style="border-top:1px solid #eee; padding-top:20px;"></td>
            </tr>

            <!-- Fallback -->
            <tr>
              <td style="font-size:12px; color:#999; line-height:1.5;">
                If the button doesn’t work, use this link:
                <br/>
                <a href="${content.buttonLink}" style="color:#ff7a00; word-break:break-all;">
                  ${content.buttonLink}
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td align="center" style="padding-top:30px; font-size:12px; color:#aaa;">
                © ${new Date().getFullYear()} Plater · Built for modern restaurants
                ${content.footerNote ? `<br/>${content.footerNote}` : ''}
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `;
};

/**
 * ✅ Email Verification
 */
export const sendVerificationEmail = async (to: string, token: string) => {
  const verificationLink = `${env.frontendUrl}/verify-email?token=${token}`;

  const subject = 'Verify your email • Plater';

  const body = getBaseTemplate({
    title: 'Verify your email',
    subtitle: `
      You’re almost in. Confirm your email to start using Plater —
      <br/><strong>more orders, zero confusion.</strong>
    `,
    buttonText: 'Verify Email →',
    buttonLink: verificationLink,
  });

  return sendEmail(to, subject, body);
};

/**
 * 🔐 Password Reset
 */
export const sendPasswordResetEmail = async (to: string, token: string) => {
  const resetLink = `${env.frontendUrl}/reset-password?token=${token}`;

  const subject = 'Reset your password • Plater';

  const body = getBaseTemplate({
    title: 'Reset your password',
    subtitle: `
      We received a request to reset your password.
      <br/>Click below to set a new one.
    `,
    buttonText: 'Reset Password →',
    buttonLink: resetLink,
    footerNote: `If you didn’t request this, you can safely ignore this email.`,
  });

  return sendEmail(to, subject, body);
};