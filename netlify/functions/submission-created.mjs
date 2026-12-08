// Runs automatically on every verified Netlify Forms submission (event-triggered function).
// Sends a branded HTML email via Google Workspace SMTP (office@weupnext.ro).
// Env vars (Netlify → Project configuration → Environment variables):
//   SMTP_USER  = office@weupnext.ro
//   SMTP_PASS  = Google app password (16 characters)
//   MAIL_TO    = optional, defaults to SMTP_USER (comma-separated for several recipients)
import nodemailer from 'nodemailer';
import { buildEmail } from './email-template.mjs';

export const handler = async (event) => {
  try {
    const { payload } = JSON.parse(event.body || '{}');
    if (!payload) return { statusCode: 200, body: 'no payload' };
    const { SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
    if (!SMTP_USER || !SMTP_PASS) {
      console.log('SMTP_USER/SMTP_PASS not set — skipping branded email');
      return { statusCode: 200, body: 'smtp not configured' };
    }
    const data = payload.data || {};
    if (data['bot-field']) return { statusCode: 200, body: 'spam' };
    const mail = buildEmail(payload.form_name, data, payload.created_at);
    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS.replace(/\s/g, '') },
    });
    await transport.sendMail({
      from: `"UPNEXT · formular site" <${SMTP_USER}>`,
      to: MAIL_TO || SMTP_USER,
      replyTo: mail.replyTo,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    console.log('Branded email sent for', payload.form_name, payload.id);
    return { statusCode: 200, body: 'sent' };
  } catch (err) {
    console.error('Email failed:', err && err.message);
    return { statusCode: 200, body: 'error logged' };
  }
};
