'use strict';
(() => {
  const invite = 'https://t.me/+wHPA3hSr4c85ZWY1';
  const get = id => document.getElementById(id);
  const fileInput = get('receipt'), button = get('upload'), caption = get('caption');
  const feedback = get('feedback'), join = get('join');
  let reader;

  // Only OCR assets come from the site. The receipt stays in memory on this device.
  function prepare() {
    if (!reader) {
      reader = Tesseract.createWorker('eng', 1, {
        workerPath: 'ocr/worker.min.js', workerBlobURL: false,
        corePath: 'ocr', langPath: 'ocr', cacheMethod: 'none',
        errorHandler: () => {}
      }).then(async worker => {
        await worker.setParameters({tessedit_pageseg_mode: '11', user_defined_dpi: '150'});
        return worker;
      }).catch(error => { reader = null; throw error; });
    }
    return reader;
  }

  // These are text checks, not bank verification. Never mark an order as settled here.
  function mismatch(text, order) {
    const lines = text.normalize('NFKC').toLowerCase().replace(/[ \t]+/g, ' ');
    if (/\b(failed|failure|declined|unsuccessful|cancelled|canceled|reversed|refunded|pending|processing|in progress|not paid|not successful|request received)\b/.test(lines))
      return 'This screenshot doesn’t show a completed payment. Check the status in your UPI app.';
    if (!/\b(successful(?:ly)?|success|paid|sent|completed|debited)\b/.test(lines))
      return 'Choose a screenshot that shows the successful payment status.';
    if (!/(?:^|[^0-9.,])999(?:\.0{1,2})?(?![0-9]|[.,][0-9])/m.test(lines))
      return 'We couldn’t read ₹999. Choose a clearer screenshot showing the full amount.';
    const compact = lines.replace(/\s/g, '');
    const hasOrder = new RegExp('(?:^|[^0-9])' + order + '(?![0-9])').test(lines);
    const shownOrder = lines.match(/(?:datespot|order(?: id)?)\s*[:#-]?\s*(\d{9})(?!\d)/);
    if (shownOrder && shownOrder[1] !== order)
      return 'The order ID is different. If you already paid, contact the admin before trying again.';
    if (!hasOrder && !compact.includes('bharatpe2r0s0c1d6v46619@unitype') && !/\bdate\s*spot\b/.test(lines))
      return 'Show the recipient or the Datespot order ID in your payment details.';
    return '';
  }

  async function inspect(file, order) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || !file.size || file.size > 12*1024*1024)
      return 'Choose a PNG, JPG or WebP screenshot up to 12 MB.';
    const photo = new Image();
    const url = URL.createObjectURL(file);
    const canvas = document.createElement('canvas');
    try {
      photo.src = url;
      await photo.decode();
      const w = photo.naturalWidth, h = photo.naturalHeight;
      if (Math.min(w,h) < 180 || w*h > 32000000)
        return 'Choose a clear screenshot of the payment details.';
      const scale = Math.min(1, 900/w, 1850/h);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(photo,0,0,canvas.width,canvas.height);
    } catch {
      return 'We couldn’t open that image. Try a different screenshot.';
    } finally {
      URL.revokeObjectURL(url);
    }
    try {
      const worker = await prepare();
      const result = await worker.recognize(canvas);
      return mismatch(result.data.text, order);
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  function warmUp() {
    if (window.Tesseract) prepare().catch(() => {});
  }
  window.addEventListener('load', () => setTimeout(warmUp, 800), {once:true});
  button.addEventListener('click', () => {
    fileInput.click();
    warmUp();
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file || button.disabled) return;
    const order = get('order').textContent;
    button.disabled = true;
    get('restart').disabled = true;
    button.setAttribute('aria-busy', 'true');
    caption.textContent = 'Checking screenshot…';
    feedback.textContent = '';
    let timeout;
    const check = Promise.race([
      inspect(file, order),
      new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('Timeout')), 30000); })
    ]).catch(() => {
      if (reader) reader.then(w => w.terminate()).catch(() => {});
      reader = null;
      return 'The screenshot check couldn’t finish. Check your connection and try again.';
    });
    const [message] = await Promise.all([check, new Promise(done => setTimeout(done, 1000))]);
    clearTimeout(timeout);
    button.removeAttribute('aria-busy');
    if (message) {
      feedback.textContent = message;
      caption.textContent = 'Try another screenshot';
      button.disabled = false;
      get('restart').disabled = false;
      get('help').textContent = 'Already paid? Don’t pay again. Contact the admin if you need help.';
      feedback.scrollIntoView({block: 'nearest'});
      return;
    }
    reader.then(w => w.terminate()).catch(() => {});
    button.hidden = true;
    get('title').textContent = 'Join the Datespot group';
    get('help').hidden = true;
    get('prompt').textContent = 'Your screenshot matches. If Telegram doesn’t open, tap below.';
    feedback.textContent = 'Opening Telegram…';
    join.href = invite;
    join.hidden = false;
    join.focus();
    window.location.assign(invite);
  });
})();
