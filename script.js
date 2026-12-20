'use strict';

const EMAIL = 'mushfiqmuhammad0@gmail.com';

/* Theme: follows the visitor's device until they choose. */
const root = document.documentElement;
document.getElementById('theme').addEventListener('click', () => {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const current = root.dataset.theme || (systemDark ? 'dark' : 'light');
  root.dataset.theme = current === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage blocked */ }
});

/* Phone menu */
const nav = document.getElementById('nav');
const menu = document.getElementById('menu');
function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menu.focus(); }
});

/* Underline the section being read */
const links = [...nav.querySelectorAll('a[href^="#"]')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const link = links.find(a => a.hash === '#' + entry.target.id);
    if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach(a => spy.observe(document.querySelector(a.hash)));

/* Copy email address */
const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
    copy.textContent = 'Copied';
  } catch (e) {
    copy.textContent = EMAIL; // clipboard blocked: show the address instead
    return;
  }
  setTimeout(() => { copy.textContent = 'Copy address'; }, 2000);
});

/* Contact form: sent through formsubmit.co, which forwards it to EMAIL. */
const form = document.getElementById('form');
const send = document.getElementById('send');
const status = document.getElementById('status');

const checks = {
  name: v => v ? '' : 'Enter your name.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email address like name@company.com.',
  message: v => v ? '' : 'Write a short message.'
};
function check(id) {
  const field = document.getElementById(id);
  const problem = checks[id](field.value.trim());
  document.getElementById(id + '-error').textContent = problem;
  if (problem) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  return !problem;
}
Object.keys(checks).forEach(id => {
  document.getElementById(id).addEventListener('input', e => {
    if (e.target.hasAttribute('aria-invalid')) check(id);
  });
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  status.textContent = '';
  const bad = Object.keys(checks).filter(id => !check(id));
  if (bad.length) { document.getElementById(bad[0]).focus(); return; }

  const data = Object.fromEntries(new FormData(form));
  send.disabled = true;
  send.textContent = 'Sending…';
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    });
    const reply = await res.json();
    // The service can answer 200 and still refuse, so check its own success flag.
    if (!res.ok || String(reply.success) !== 'true') throw new Error(reply.message);
    form.reset();
    status.textContent = 'Message sent. Thank you, I will reply by email.';
  } catch (err) {
    const gmail = document.createElement('a');
    const body = `${data.message}\n\n${data.name}\n${data.email}`;
    gmail.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent('Message from your portfolio')}&body=${encodeURIComponent(body)}`;
    gmail.target = '_blank';
    gmail.rel = 'noopener';
    gmail.textContent = 'Send it with Gmail';
    status.replaceChildren('Your message was not sent. ', gmail, ` or write to ${EMAIL}.`);
  }
  send.disabled = false;
  send.textContent = 'Send message';
});

document.getElementById('year').textContent = new Date().getFullYear();
