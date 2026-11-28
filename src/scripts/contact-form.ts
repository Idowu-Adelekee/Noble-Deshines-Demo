/**
 * Sends every [data-contact-form] to Web3Forms with fetch, so visitors stay on the page.
 * Without JavaScript the form still posts normally and Web3Forms shows its own thank-you page.
 */
const MESSAGES = {
  sending: 'Sending your message…',
  sent: 'Thank you. Your message is on its way and we’ll reply within one working day.',
  failed: 'Sorry, that didn’t send. Please try again, or email nobledeshines@gmail.com.',
  offline: 'You seem to be offline. Please check your connection and try again.',
};

document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const say = (text: string, state: 'idle' | 'ok' | 'error') => {
    if (!status) return;
    status.textContent = text;
    status.dataset.state = state;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (!navigator.onLine) return say(MESSAGES.offline, 'error');

    say(MESSAGES.sending, 'idle');
    form.setAttribute('aria-busy', 'true');
    if (button) button.disabled = true;

    const data = new FormData(form);
    // let replies go straight to the visitor
    const email = data.get('email');
    if (typeof email === 'string' && email) data.set('replyto', email);

    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        form.reset();
        say(MESSAGES.sent, 'ok');
      } else {
        say(MESSAGES.failed, 'error');
      }
    } catch {
      say(MESSAGES.failed, 'error');
    } finally {
      form.removeAttribute('aria-busy');
      if (button) button.disabled = false;
    }
  });
});
