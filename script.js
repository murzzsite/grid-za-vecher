const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/FXJMP8TE6U';
// Ссылки на документы. Когда клиент пришлёт свои адреса, поменять только здесь.
const LEGAL_DOCS = { consent: 'https://grid-family.ru/salegridbot/personal-data.html#consent', policy: 'https://grid-family.ru/privacy-policy.html' };
const CONSENT_VERSION = 'consent-v1 2026-12-03';
document.querySelectorAll('[data-legal]').forEach(a => { const u = LEGAL_DOCS[a.dataset.legal]; if (u) a.href = u; });
// Код заявки: 8 символов, латиница + цифры (без похожих 0/O, 1/I)
function makeLeadCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = [];
  const rnd = new Uint32Array(8);
  try { crypto.getRandomValues(rnd); } catch (e) { for (let i = 0; i < 8; i++) rnd[i] = Math.floor(Math.random() * 4294967296); }
  for (let i = 0; i < 8; i++) out.push(abc[rnd[i] % abc.length]);
  return out.join('');
}
// Локальное время с часовым поясом: 2026-12-03T17:45:10+03:00
function localIso(d) {
  const p = n => String(n).padStart(2, '0'), off = -d.getTimezoneOffset(), a = Math.abs(off);
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + (off >= 0 ? '+' : '-') + p(Math.floor(a / 60)) + ':' + p(a % 60);
}
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const modal = $('#modal'), form = $('#leadForm'), err = $('#formErr');
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'];
  const q = new URLSearchParams(location.search);
  const store = {};
  try { KEYS.forEach(k => { const v = q.get(k); if (v) localStorage.setItem('gf_' + k, v); store[k] = v || localStorage.getItem('gf_' + k) || ''; }); }
  catch (e) { KEYS.forEach(k => { store[k] = q.get(k) || ''; }); }

  const open = () => { modal.hidden = false; document.body.style.overflow = 'hidden'; setTimeout(() => form.elements.name.focus(), 50); };
  const close = () => { modal.hidden = true; document.body.style.overflow = ''; };
  document.querySelectorAll('main .cta, .mobile-cta').forEach(b => b.addEventListener('click', open));
  modal.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });

  const phone = form.elements.phone;
  const fmt = raw => {
    let d = raw.replace(/\D/g, '').slice(0, 15);
    if (!d) return raw.includes('+') ? '+' : '';
    if (d[0] === '8' && d.length > 1) d = '7' + d.slice(1);
    if (d[0] === '7') {
      let o = '+7';
      if (d.length > 1) o += ' ' + d.slice(1, 4);
      if (d.length > 4) o += ' ' + d.slice(4, 7);
      if (d.length > 7) o += '-' + d.slice(7, 9);
      if (d.length > 9) o += '-' + d.slice(9, 11);
      return o;
    }
    return '+' + d;
  };
  phone.addEventListener('input', () => { phone.value = fmt(phone.value); });

  const say = t => { err.textContent = t; err.hidden = !t; };
  const agreeBox = form.querySelector('.agree-box');
  form.elements.consent.addEventListener('change', () => { if (form.elements.consent.checked) { agreeBox.classList.remove('need'); say(''); } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.elements._gotcha.value) return;
    const name = form.elements.name.value.trim(), ph = form.elements.phone.value, mail = form.elements.email.value.trim();
    const digits = ph.replace(/\D/g, '');
    if (!name) return say('Введите имя');
    if (digits.length < 10 || (digits[0] === '7' && digits.length !== 11)) return say('Введите полный номер с кодом страны, например +7 999 000-00-00');
    if (!/^\S+@\S+\.\S+$/.test(mail)) return say('Введите корректный e-mail');
    if (!form.elements.consent.checked) { agreeBox.classList.add('need'); form.elements.consent.focus(); return say('Отметьте галочку согласия на обработку персональных данных: без неё мы не сможем записать вас на вебинар'); }
    say('');
    const now = new Date(), code = makeLeadCode();
    const btn = form.querySelector('button[type=submit]'), lbl = btn.querySelector('.lbl'), orig = lbl.textContent;
    btn.disabled = true; lbl.textContent = 'Отправляем…';
    const payload = { name, phone: ph, email: mail, comment: 'Регистрация на вебинар «GRID-бот за один вечер»', page_url: location.href };
    payload['Код заявки'] = code;
    payload['Согласие на обработку ПДн'] = 'да';
    payload['Время согласия (локальное)'] = localIso(now);
    payload['Время согласия (UTC)'] = now.toISOString();
    payload['Версия текста согласия'] = CONSENT_VERSION;
    KEYS.forEach(k => { if (store[k]) payload[k] = store[k]; });
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      try { sessionStorage.setItem('gf_lead_code', code); } catch (e) {}
      location.assign('thanks.html' + location.search);
    } catch (x) {
      console.error(x); say('Не удалось отправить заявку. Попробуйте ещё раз.');
      btn.disabled = false; lbl.textContent = orig;
    }
  });
})();
