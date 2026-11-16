(() => {
  const params = new URLSearchParams(location.search);
  const withUtm = target => {
    const url = new URL(target);
    params.forEach((v, k) => { if (k.toLowerCase().indexOf('utm_') === 0) url.searchParams.set(k, v); });
    return url.toString();
  };
  document.querySelector('.thanks-telegram').href = withUtm('https://my.winwinbot.com/bot/Grid_Bot_bot?uuid=3f4eea44-d64b-4bc7-86f2-07c0777c10c3&redir=true');
  document.querySelector('.thanks-vk').href = withUtm('https://vk.ru/app5898182_-217586035#s=3803746');
  const mp = ['s=3824307'];
  params.forEach((v, k) => { if (k.toLowerCase().indexOf('utm_') === 0 && (mp.join('-') + '-' + k + '=' + v).length <= 128) mp.push(k + '=' + v); });
  const m = new URL('https://max.ru/id290104707277_bot'); m.searchParams.set('start', mp.join('-'));
  document.querySelector('.thanks-max').href = m.toString();
})();
