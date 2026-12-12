import { buildRequest, COMPANY_EMAIL, TASK_HINTS } from './request.mjs?v=20261212';

const byId = id => document.getElementById(id);
const menu = byId('menu-toggle');
const nav = byId('main-nav');
const header = document.querySelector('.site-header');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
for (const type of ['click', 'focusin']) {
  document.addEventListener(type, event => {
    if (nav.classList.contains('open') && (!header.contains(event.target) || event.target.closest('.brand,.header-email'))) setMenu(false);
  });
}
window.matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));
menu.hidden = false;
header.classList.add('interactive');

const form = byId('rental-form');
const description = byId('description');
const error = byId('error');
const dialog = byId('request-dialog');
const preview = byId('request-preview');
const copyStatus = byId('copy-status');
const send = byId('send-email');
const address = byId('address');
const copyAddress = byId('copy-address');
let edit = false;

function syncTip() {
  const hint = TASK_HINTS[form.elements.task.value] || TASK_HINTS.other;
  byId('task-tip').textContent = hint.tip;
  description.placeholder = hint.example;
}

function updateDescription() {
  byId('counter').textContent = description.value.length + ' / ' + description.maxLength;
  description.removeAttribute('aria-invalid');
  error.hidden = true;
}

form.addEventListener('change', event => {
  if (event.target.name === 'task') syncTip();
});
description.addEventListener('input', updateDescription);
window.addEventListener('pageshow', () => {
  syncTip();
  updateDescription();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  let request;
  try {
    request = buildRequest(Object.fromEntries(new FormData(form)));
  } catch {
    description.setAttribute('aria-invalid', 'true');
    error.textContent = 'Опишите, что нужно сделать.';
    error.hidden = false;
    description.focus();
    return;
  }
  preview.textContent = request.body;
  preview.scrollTop = 0;
  send.href = byId('letter-address').href = request.mailto;
  byId('long-note').hidden = !request.isLong;
  copyStatus.textContent = '';
  edit = false;
  dialog.showModal();
  dialog.scrollTop = 0;
});
byId('close-dialog').addEventListener('click', () => dialog.close());
byId('edit-request').addEventListener('click', () => {
  edit = true;
  dialog.close();
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  send.href = byId('letter-address').href = 'mailto:' + COMPANY_EMAIL;
  preview.textContent = '';
  if (edit) description.focus();
});

async function copyText(node, status, message) {
  status.textContent = '';
  try {
    await navigator.clipboard.writeText(node.textContent.trim());
    status.textContent = message;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.';
  }
}
byId('copy-request').addEventListener('click', () => copyText(preview, copyStatus, 'Текст скопирован. Вставьте его в письмо.'));
copyAddress.addEventListener('click', () => copyText(address, byId('address-status'), 'Адрес скопирован.'));
copyAddress.hidden = false;

if (typeof dialog.showModal === 'function') {
  syncTip();
  updateDescription();
  form.noValidate = true;
  form.hidden = false;
  document.querySelector('.fallback').hidden = true;
}
