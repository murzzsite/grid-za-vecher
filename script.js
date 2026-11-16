const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/FXJMP8TE6U';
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
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.elements._gotcha.value) return;
    const name = form.elements.name.value.trim(), ph = form.elements.phone.value, mail = form.elements.email.value.trim();
    const digits = ph.replace(/\D/g, '');
    if (!name) return say('Введите имя');
    if (digits.length < 10 || (digits[0] === '7' && digits.length !== 11)) return say('Введите полный номер с кодом страны, например +7 999 000-00-00');
    if (!/^\S+@\S+\.\S+$/.test(mail)) return say('Введите корректный e-mail');
    say('');
    const btn = form.querySelector('button[type=submit]'), lbl = btn.querySelector('.lbl'), orig = lbl.textContent;
    btn.disabled = true; lbl.textContent = 'Отправляем…';
    const payload = { name, phone: ph, email: mail, comment: 'Регистрация на вебинар «GRID-бот за один вечер»', page_url: location.href };
    KEYS.forEach(k => { if (store[k]) payload[k] = store[k]; });
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      location.assign('thanks.html' + location.search);
    } catch (x) {
      console.error(x); say('Не удалось отправить заявку. Попробуйте ещё раз.');
      btn.disabled = false; lbl.textContent = orig;
    }
  });
})();
