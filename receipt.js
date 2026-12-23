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
    caption.textContent = 'Opening Telegram…';
    feedback.textContent = '';

    await new Promise(resolve => setTimeout(resolve, 1100));

    const main = get('upload').closest('main');
    main.innerHTML = '<p class="redirecting" role="status" aria-live="polite">Redirecting to Telegram…</p>';
    await new Promise(resolve => setTimeout(resolve, 800));
    window.location.assign(invite);
  });
})();
