export const COMPANY_EMAIL = 'sib-tehnika@mail.ru';
export const TASK_LABELS = Object.freeze({
  earth: 'Земляные работы',
  lifting: 'Подъём и монтаж',
  transport: 'Перевозка и погрузка',
  other: 'Другая задача',
});

export const TASK_HINTS = Object.freeze({
  earth: {
    tip: 'Для земляных работ укажите размеры траншеи или котлована и тип грунта.',
    example: 'Например, выкопать траншею длиной 20 м и глубиной 1,5 м.',
  },
  lifting: {
    tip: 'Для подъёма и монтажа укажите массу груза, высоту подъёма и расстояние до места установки.',
    example: 'Например, поднять балку массой 2 т на высоту 6 м.',
  },
  transport: {
    tip: 'Для перевозки укажите вид и объём груза, откуда и куда его доставить. Уточните, нужна ли погрузка.',
    example: 'Например, погрузить и перевезти 8 м³ песка со склада на стройплощадку.',
  },
  other: {
    tip: 'Опишите задачу и условия на объекте. Если знаете, какая техника нужна, укажите её в запросе.',
    example: 'Например, расчистить площадку площадью 600 м². Ширина въезда 3 м.',
  },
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
    'Прошу подобрать технику для аренды.',
    `Задача: ${task}`,
    `Описание работ: ${description}`,
  ];
  if (location) lines.push(`Место работ: ${location}`);
  if (period) lines.push(`Начало работ: ${period}`);
  if (duration) lines.push(`Срок аренды: ${duration}`);
  lines.push('', 'Подскажите, какая техника доступна и сколько будет стоить аренда.');
  const body = lines.join('\n');
  const mailto = `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, mailto, recipient: COMPANY_EMAIL, isLong: mailto.length > 2000 };
}
