/**
 * Форма «Коммерс» для браузера, без внешних зависимостей.
 * Добавьте на нужную страницу <div id="kommers"></div>
 * и подключите <script src="/path/to/kommers.js" defer></script>.
 * Для страницы, которая появляется после загрузки приложения,
 * вызовите window.mountKommers(элемент) после его появления.
 * Метод read() возвращает данные, пустые поля имеют значение null:
 * const data = window.mountKommers(document.querySelector('#kommers')).read();
 */
(() => {
  'use strict';

  const fields = [
    ['address', 'Адрес', 'text'],
    ['area', 'Площадь, м²', 'decimal'],
    ['spotlights', 'Светильники, шт.', 'integer'],
    ['track', 'Трек, пог. м', 'decimal'],
    ['floatingCeiling', 'Парящий потолок, пог. м', 'decimal'],
    ['shadowProfile', 'Теневой профиль, пог. м', 'decimal'],
    ['standardProfile', 'Обычный профиль, пог. м', 'decimal'],
    ['chandeliers', 'Люстры, шт.', 'integer'],
    ['lightLines', 'Световые линии, пог. м', 'decimal'],
    ['niche', 'Ниша, пог. м', 'decimal'],
    ['ledStrip', 'Подсветка (диодная лента), пог. м', 'decimal'],
    ['transformers', 'Трансформаторы, шт.', 'integer'],
    ['pipeBypasses', 'Обвод труб, шт.', 'integer'],
  ];

  const mounted = new WeakMap();

  function mountKommers(container) {
    if (mounted.has(container)) return mounted.get(container);

    // Отдельный блок позволяет вставить «Коммерс» внутрь существующей формы.
    const section = document.createElement('section');
    const title = document.createElement('h2');
    title.textContent = 'Коммерс';
    section.append(title);

    const controls = new Map();

    function addField(labelText, control) {
      const row = document.createElement('p');
      const label = document.createElement('label');
      label.append(labelText, document.createElement('br'), control);
      row.append(label);
      section.append(row);
    }

    for (const [name, label, kind] of fields) {
      const input = document.createElement('input');
      input.name = 'kommers_' + name;
      input.type = kind === 'text' ? 'text' : 'number';
      if (kind !== 'text') {
        input.min = '0';
        input.step = kind === 'integer' ? '1' : 'any';
        input.inputMode = kind === 'integer' ? 'numeric' : 'decimal';
      }
      controls.set(name, input);
      addField(label, input);
    }

    const insertColors = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = 'Цвет вставки';
    insertColors.append(legend);
    for (const [value, caption] of [['', 'Не указано'], ['black', 'Чёрная'], ['white', 'Белая']]) {
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'kommers_insertColor';
      input.value = value;
      input.checked = value === '';
      const label = document.createElement('label');
      label.append(input, ' ' + caption);
      const row = document.createElement('div');
      row.append(label);
      insertColors.append(row);
    }
    section.append(insertColors);

    container.append(section);

    const api = {
      // Возвращает null, если число в одном из полей не прошло проверку.
      read() {
        const data = {};
        for (const [name, input] of controls) {
          if (!input.reportValidity()) return null;
          data[name] = input.type === 'number'
            ? (input.value === '' ? null : input.valueAsNumber)
            : (input.value.trim() || null);
        }
        data.insertColor = insertColors.querySelector('input:checked')?.value || null;
        return data;
      },
    };
    mounted.set(container, api);
    return api;
  }

  window.mountKommers = mountKommers;

  function autoMount() {
    const container = document.getElementById('kommers');
    if (container) mountKommers(container);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount, { once: true });
  } else {
    autoMount();
  }
})();
