'use strict';
(() => {
  const upiId = 'BHARATPE2R0S0C1D6V46619@unitype';
  const byId = id => document.getElementById(id);
  const order = byId('order'), timer = byId('timer'), qr = byId('qr');
  const paymentLinks = [byId('qr-link'), byId('pay')];
  let deadline, ticker;

  function randomOrder() {
    const data = new Uint32Array(1);
    let id;
    do {
      crypto.getRandomValues(data);
      id = String(100000000 + data[0] % 900000000);
    } while (data[0] >= 3600000000 || id === order.textContent);
    return id;
  }

  // A local countdown limits what this page shows. It never asserts settlement.
  function updateTime() {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    timer.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    if (seconds > 0) return;
    clearInterval(ticker);
    for (const link of paymentLinks) {
      link.hidden = true;
      link.removeAttribute('href');
    }
    qr.removeAttribute('src');
    byId('expired').hidden = false;
  }

  function start() {
    clearInterval(ticker);
    const id = randomOrder();
    const uri = 'upi://pay?pa=' + upiId + '&pn=Datespot&tr=' + id
      + '&tn=Datespot%20' + id + '&am=999.00&cu=INR';
    const code = qrcode(0, 'M');
    code.addData(uri, 'Byte');
    code.make();
    qr.src = code.createDataURL(12, 48);
    order.textContent = id;
    byId('expired').hidden = true;
    for (const link of paymentLinks) {
      link.href = uri;
      link.hidden = false;
    }
    deadline = Date.now() + 300000;
    updateTime();
    ticker = setInterval(updateTime, 500);
  }

  byId('restart').addEventListener('click', start);
  for (const link of paymentLinks) {
    link.addEventListener('click', event => {
      if (Date.now() >= deadline) {
        event.preventDefault();
        updateTime();
      }
    });
  }
  document.addEventListener('visibilitychange', updateTime);
  window.addEventListener('pageshow', updateTime);
  start();
})();
