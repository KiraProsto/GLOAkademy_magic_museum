const form = document.querySelector('#artifact-form');
const type = form.elements.namedItem('type');
const wandFields = document.querySelector('#wand-fields');
const portalFields = document.querySelector('#portal-fields');
const table = document.querySelector('#artifacts');
const status = document.querySelector('#status');
const storageKey = 'magic-museum.artifacts';

class Artifact {
  constructor(data) {
    this.title = data.name;
    this.power = Number(data.power);
    this.active = data.active === true || data.active === 'true';
    this.receivedAt = new Date(data.receivedAt);
  }

  get title() {
    return this.name;
  }

  set title(value) {
    this.name = value.trim();
  }

  removeFrom(list) {
    return list.filter((item) => item !== this);
  }
}

class MagicWand extends Artifact {
  constructor(data) {
    super(data);
    this.type = 'wand';
    this.coreName = data.core;
    this.lengthCm = Number(data.lengthCm);
  }

  get coreName() {
    return this.core;
  }

  set coreName(value) {
    this.core = value.trim();
  }
}

class Portal extends Artifact {
  constructor(data) {
    super(data);
    this.type = 'portal';
    this.destinationName = data.destination;
    this.rangeKm = Number(data.rangeKm);
  }

  get destinationName() {
    return this.destination;
  }

  set destinationName(value) {
    this.destination = value.trim();
  }
}

function createArtifact(data) {
  if (data.type === 'wand') {
    return new MagicWand(data);
  }

  return new Portal(data);
}

const saved = localStorage.getItem(storageKey);
let artifacts = saved ? JSON.parse(saved).map(createArtifact) : [];

function showFields() {
  wandFields.hidden = type.value !== 'wand';
  wandFields.disabled = wandFields.hidden;

  portalFields.hidden = type.value !== 'portal';
  portalFields.disabled = portalFields.hidden;
}

function showTable() {
  table.textContent = '';

  if (artifacts.length === 0) {
    const cell = table.insertRow().insertCell();
    cell.colSpan = 10;
    cell.className = 'empty';
    cell.textContent = 'В коллекции пока нет экспонатов.';
    return;
  }

  for (const item of artifacts) {
    const row = table.insertRow();
    const values = [
      item.type === 'wand' ? 'Волшебная палочка' : 'Портал',
      item.title,
      item.power,
      item.active ? 'Активен' : 'Неактивен',
      item.receivedAt.toISOString().slice(0, 10),
      item.coreName ?? '—',
      item.lengthCm ?? '—',
      item.destinationName ?? '—',
      item.rangeKm ?? '—',
    ];

    for (const value of values) {
      row.insertCell().textContent = value;
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'delete-button';
    button.textContent = 'Удалить';
    row.insertCell().append(button);

    button.addEventListener('click', () => {
      saveArtifacts(item.removeFrom(artifacts));
      status.textContent = 'Экспонат удалён.';
    });
  }
}

function saveArtifacts(list) {
  localStorage.setItem(storageKey, JSON.stringify(list));
  artifacts = list;
  showTable();
}

type.addEventListener('change', showFields);

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form));
  const item = createArtifact(data);

  saveArtifacts([...artifacts, item]);
  form.reset();
  showFields();
  status.textContent = 'Экспонат сохранён.';
});

showFields();
showTable();
