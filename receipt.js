'use strict';
(() => {
  const invite = 'https://t.me/+wHPA3hSr4c85ZWY1';
  const get = id => document.getElementById(id);
  const fileInput = get('receipt');
  const button = get('upload');
  const caption = get('caption');
  const feedback = get('feedback');
  const join = get('join');

  button.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file || button.disabled) return;

    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || !file.size || file.size > 12 * 1024 * 1024) {
      feedback.textContent = 'Choose a PNG, JPG or WebP screenshot up to 12 MB.';
      return;
    }

    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    caption.textContent = 'Checking screenshot…';
    feedback.textContent = '';

    // This is a brief demo step only. It does not inspect or verify payment.
    await new Promise(resolve => setTimeout(resolve, 1100));

    button.removeAttribute('aria-busy');
    button.hidden = true;
    get('title').textContent = 'Continue to Telegram';
    get('prompt').textContent = 'Demo check complete. Send this screenshot to Adarsh in Telegram for manual payment verification.';
    get('help').hidden = true;
    feedback.textContent = 'Payment not verified on this page.';
    join.href = invite;
    join.hidden = false;
    join.focus();
    window.location.assign(invite);
  });
})();
