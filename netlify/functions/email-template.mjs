// Builds the branded notification email for UPNEXT form submissions.
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const handleUrl = (v, base) => {
  if (!v) return '';
  const t = String(v).trim();
  if (/^https?:\/\//i.test(t)) return t;
  return base + t.replace(/^@/, '').replace(/^\/+/, '');
};

const FORMS = {
  brief:     { kind: 'brand',   lang: 'RO' },
  'brief-en': { kind: 'brand',  lang: 'EN' },
  join:      { kind: 'creator', lang: 'RO' },
  'join-en': { kind: 'creator', lang: 'EN' },
};

export function buildEmail(formName, d, createdAt) {
  const f = FORMS[formName] || { kind: 'brand', lang: '' };
  const isCreator = f.kind === 'creator';
  const name = (d.name || '').trim() || '(fără nume)';
  const when = new Date(createdAt || Date.now()).toLocaleString('ro-RO', { timeZone: 'Europe/Bucharest', dateStyle: 'long', timeStyle: 'short' });

  const rows = isCreator ? [
    ['Nume', esc(name)],
    ['Email', d.email ? `<a href="mailto:${esc(d.email)}" style="color:#A31730">${esc(d.email)}</a>` : ''],
    ['Telefon', d.phone ? `<a href="tel:${esc(d.phone.replace(/\s/g, ''))}" style="color:#A31730">${esc(d.phone)}</a>` : ''],
    ['Oraș', esc(d.city)],
    ['Instagram', d.instagram ? `<a href="${esc(handleUrl(d.instagram, 'https://instagram.com/'))}" style="color:#A31730">${esc(d.instagram)}</a>` : ''],
    ['TikTok', d.tiktok ? `<a href="${esc(handleUrl(d.tiktok, 'https://www.tiktok.com/@'))}" style="color:#A31730">${esc(d.tiktok)}</a>` : ''],
    ['Alt link', d.other_link ? `<a href="${esc(d.other_link)}" style="color:#A31730">${esc(d.other_link)}</a>` : ''],
    ['Urmăritori', esc(d.followers)],
    ['Conținut', esc(d.niche)],
    ['Acord GDPR', d.consent ? 'Da' : 'Nu'],
  ] : [
    ['Nume', esc(name)],
    ['Email', d.email ? `<a href="mailto:${esc(d.email)}" style="color:#A31730">${esc(d.email)}</a>` : ''],
    ['Brand / companie', esc(d.brand)],
    ['Subiect', esc(d.subject)],
  ];

  const tableRows = rows.filter(([, v]) => v).map(([k, v]) => `
          <tr>
            <td style="padding:12px 0;border-bottom:1px solid #eee;width:150px;vertical-align:top;font:600 11px/1.4 Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#888">${k}</td>
            <td style="padding:12px 0;border-bottom:1px solid #eee;font:400 15px/1.5 Arial,sans-serif;color:#111">${v}</td>
          </tr>`).join('');

  const msg = (d.message || '').trim();
  const msgBlock = msg ? `
      <tr><td style="padding:28px 32px 0">
        <p style="margin:0 0 8px;font:600 11px/1.4 Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#888">${isCreator ? 'Despre creator' : 'Ce vrea să obțină'}</p>
        <div style="background:#F6F1E8;border-left:3px solid #A31730;padding:16px 18px;font:400 15px/1.6 Arial,sans-serif;color:#111;white-space:pre-wrap">${esc(msg)}</div>
      </td></tr>` : '';

  const title = isCreator ? 'Creator nou' : 'Brief nou';
  const tag = isCreator ? 'Join UPNEXT' : 'Brief de la un brand';
  const headline = isCreator
    ? `${esc(name)}${d.followers ? ` · ${esc(d.followers)}` : ''}`
    : `${esc(name)}${d.brand ? ` · ${esc(d.brand)}` : ''}`;

  const replySubject = isCreator ? 'UPNEXT — aplicația ta Join UPNEXT' : `UPNEXT — ${d.subject || 'brief-ul tău'}`;
  const replyBtn = d.email ? `<a href="mailto:${esc(d.email)}?subject=${encodeURIComponent(replySubject)}" style="display:inline-block;background:#A31730;color:#fff;text-decoration:none;font:700 13px/1 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:14px 22px">Răspunde lui ${esc(name.split(' ')[0])}</a>` : '';
  const profileBtn = isCreator && d.instagram ? `&nbsp; <a href="${esc(handleUrl(d.instagram, 'https://instagram.com/'))}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font:700 13px/1 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:14px 22px">Vezi Instagram</a>` : '';

  const html = `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#EDEDED">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EDEDED;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
        <tr><td style="background:#000;padding:22px 32px">
          <img src="https://weupnext.ro/assets/logo/upn_ISOTYPE_White_COLOR.png" width="40" alt="UPNEXT" style="display:inline-block;vertical-align:middle;border:0">
          <span style="display:inline-block;vertical-align:middle;margin-left:12px;font:700 12px/1 Arial,sans-serif;letter-spacing:.2em;color:#fff">UPNEXT / AGENCY</span>
        </td></tr>
        <tr><td style="background:#A31730;padding:28px 32px">
          <p style="margin:0 0 6px;font:600 11px/1.4 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2EADA">${tag}${f.lang ? ' · ' + f.lang : ''} · ${esc(when)}</p>
          <p style="margin:0;font:900 26px/1.15 Arial,sans-serif;text-transform:uppercase;color:#fff">${headline}</p>
        </td></tr>
        <tr><td style="padding:12px 32px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${tableRows}
          </table>
        </td></tr>${msgBlock}
        <tr><td style="padding:28px 32px 32px">${replyBtn}${profileBtn}</td></tr>
        <tr><td style="background:#000;padding:16px 32px;font:400 11px/1.5 Arial,sans-serif;color:#9a9a9a">
          Trimis automat de formularul de pe weupnext.ro${isCreator ? '/join' : ''}. Toate mesajele sunt salvate și în Netlify → Forms.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const subject = isCreator
    ? `Creator nou: ${name}${d.instagram ? ' · ' + d.instagram : ''}${d.followers ? ' · ' + d.followers : ''}`
    : `Brief nou: ${d.brand ? d.brand + ' — ' : ''}${name}${d.subject ? ' · ' + d.subject : ''}`;

  const text = rows.filter(([, v]) => v).map(([k]) => `${k}: ${(k === 'Acord GDPR') ? (d.consent ? 'Da' : 'Nu') : (d[{ 'Nume':'name','Email':'email','Telefon':'phone','Oraș':'city','Instagram':'instagram','TikTok':'tiktok','Alt link':'other_link','Urmăritori':'followers','Conținut':'niche','Brand / companie':'brand','Subiect':'subject' }[k]] || '')}`).join('\n') + (msg ? `\n\n${msg}` : '');

  return { subject, html, text, replyTo: d.email || undefined };
}
