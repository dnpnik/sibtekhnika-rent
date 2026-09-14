import { buildRequest, TASK_LABELS } from './request.mjs';

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
document.documentElement.classList.add('js');
menuButton.hidden = false;
function closeMenu(restoreFocus = false) {
  nav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  if (restoreFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  nav.classList.toggle('is-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) closeMenu(true);
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) closeMenu();
});
const mobileQuery = window.matchMedia('(max-width:900px)');
mobileQuery.addEventListener('change', () => closeMenu());

const taskSelect = document.querySelector('#task');
const taskButtons = [...document.querySelectorAll('[data-task]')];
function selectTask(task) {
  if (!Object.hasOwn(TASK_LABELS, task)) return;
  taskSelect.value = task;
  document.querySelector('#selection-status').textContent = `Выбрано: ${TASK_LABELS[task]}`;
  for (const button of taskButtons) {
    const selected = button.dataset.task === task;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
}
for (const button of taskButtons) {
  button.addEventListener('click', () => selectTask(button.dataset.task));
  button.disabled = false;
}
taskSelect.addEventListener('change', () => selectTask(taskSelect.value));

const form = document.querySelector('#rental-form');
const description = document.querySelector('#description');
const dialog = document.querySelector('#request-dialog');
const preview = document.querySelector('#request-preview');
const status = document.querySelector('#copy-status');
let currentRequest;
let restoreFocus;

const errorMessage = document.querySelector('#form-error');
description.addEventListener('input', () => {
  description.setCustomValidity('');
  description.removeAttribute('aria-invalid');
  errorMessage.hidden = true;
  document.querySelector('#description-count').textContent = `${description.value.length} / 900`;
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    currentRequest = buildRequest(Object.fromEntries(new FormData(form)));
  } catch {
    const message = 'Опишите, что нужно сделать.';
    description.setCustomValidity(message);
    description.setAttribute('aria-invalid', 'true');
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    description.reportValidity();
    return;
  }
  preview.textContent = currentRequest.body;
  document.querySelector('#send-email').href = currentRequest.mailto;
  status.textContent = '';
  restoreFocus = document.activeElement;
  document.body.classList.add('dialog-open');
  dialog.showModal();
});

document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  restoreFocus?.focus();
});

document.querySelector('#copy-request').addEventListener('click', async () => {
  if (!currentRequest) return;
  try {
    await navigator.clipboard.writeText(currentRequest.body);
    status.textContent = 'Текст скопирован. Вставьте его в письмо.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(preview);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    preview.focus();
    status.textContent = 'Текст выделен. Нажмите Ctrl+C или выберите «Копировать».';
  }
});

// The form stays disabled until the submit handler is attached.
document.querySelector('#request-fields').disabled = false;
