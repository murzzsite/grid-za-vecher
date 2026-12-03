(() => {
  // Ссылки клиента на ботов (с его utm). Если страница открыта с другим utm_source, подставляем его вместо cpa_net01.
  // Код заявки (8 символов) добавляется в каждую кнопку как utm_term=CPA<код>: по нему ClientHub связывает запуск бота с заявкой.
  const LINKS = {
    '.thanks-vk': 'https://vk.ru/app5898182_-217586035#s=3803746&force=1&utm_source=cpa_net01',
    '.thanks-telegram': 'https://t.me/gridfamily_bot?start=s=3903727-utm_source=cpa_net01',
    '.thanks-max': 'https://max.ru/id290104707277_bot?start=s=3824307-utm_source=cpa_net01'
  };
  let src = '', code = '';
  try { src = new URLSearchParams(location.search).get('utm_source') || localStorage.getItem('gf_utm_source') || ''; } catch (e) {}
  if (!src) { try { src = JSON.parse(sessionStorage.getItem('gf_utm') || '{}').utm_source || ''; } catch (e) {} }
  try { code = sessionStorage.getItem('gf_lead_code') || ''; } catch (e) {}
  const ok = /^[A-Za-z0-9_]{1,32}$/.test(src);
  const codeOk = /^[A-Z0-9]{8}$/.test(code);
  Object.keys(LINKS).forEach(sel => {
    const a = document.querySelector(sel);
    if (!a) return;
    let href = ok ? LINKS[sel].replace('utm_source=cpa_net01', 'utm_source=' + src) : LINKS[sel];
    if (codeOk) href += (sel === '.thanks-vk' ? '&' : '-') + 'utm_term=CPA' + code;
    a.href = href;
  });
})();
