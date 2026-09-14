export const COMPANY_EMAIL = 'sib-tehnika@mail.ru';
export const TASK_LABELS = Object.freeze({
  earth: 'Земляные работы',
  lifting: 'Подъём и монтаж',
  transport: 'Перевозка и погрузка',
  other: 'Другая задача',
});

function clean(value, limit) {
  const text = String(value ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim();
  // Keep the HTML maxlength (UTF-16) limit without leaving a broken surrogate.
  return text.slice(0, limit).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '');
}

export function buildRequest(fields) {
  const task = Object.hasOwn(TASK_LABELS, fields.task) ? TASK_LABELS[fields.task] : TASK_LABELS.other;
  const description = clean(fields.description, 900);
  if (!description) throw new Error('Опишите, что нужно сделать.');
  const location = clean(fields.location, 160);
  const period = clean(fields.period, 100);
  const duration = clean(fields.duration, 100);
  const subject = `Запрос на аренду техники — ${task}`;
  const lines = [
    'Здравствуйте!', '',
    'Прошу уточнить возможность аренды техники и условия.', '',
    `Задача: ${task}`,
    `Описание работ: ${description}`,
    `Место работ: ${location || 'уточним при согласовании'}`,
    `Дата или период: ${period || 'уточним при согласовании'}`,
    `Срок аренды: ${duration || 'уточним при согласовании'}`, '',
    'Пожалуйста, сообщите о подходящей технике, её наличии, стоимости и порядке аренды.',
  ];
  const body = lines.join('\n');
  const mailto = `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, mailto, recipient: COMPANY_EMAIL };
}
