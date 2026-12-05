const DEFAULT_EXERCISES = [
  {
    name: 'Press de Banca',
    muscle: 'Pectorales',
    target: '3 series · 10 repeticiones',
    posture: 'Apoya pies, glúteos y espalda; lleva la barra al pecho con control.',
    breath: 'Inhala al bajar y exhala al empujar.',
    mistake: 'Rebotar la barra sobre el pecho o perder el apoyo de los pies.'
  },
  {
    name: 'Sentadilla',
    muscle: 'Cuádriceps y glúteos',
    target: '4 series · 8 repeticiones',
    posture:
      'Mantén el abdomen firme y las rodillas alineadas con los pies; baja hasta donde conserves el control.',
    breath: 'Inhala antes de bajar y exhala al subir.',
    mistake: 'Levantar los talones o dejar que las rodillas colapsen hacia dentro.'
  },
  {
    name: 'Peso Muerto',
    muscle: 'Glúteos e isquiotibiales',
    target: '3 series · 8 repeticiones',
    posture:
      'Acerca la barra a las piernas, lleva la cadera atrás y conserva la espalda estable.',
    breath: 'Prepara el abdomen antes de levantar y exhala al completar la subida.',
    mistake: 'Redondear la espalda o alejar la barra del cuerpo.'
  },
  {
    name: 'Remo con Barra',
    muscle: 'Espalda',
    target: '3 series · 12 repeticiones',
    posture:
      'Inclina el tronco desde la cadera, flexiona ligeramente las rodillas y lleva la barra hacia el abdomen.',
    breath: 'Exhala al tirar e inhala al bajar.',
    mistake: 'Balancear el tronco para mover más peso.'
  },
  {
    name: 'Press Militar',
    muscle: 'Hombros',
    target: '3 series · 10 repeticiones',
    posture:
      'Mantén abdomen y glúteos firmes y empuja la barra por encima de la cabeza con control.',
    breath: 'Exhala al empujar e inhala al bajar.',
    mistake: 'Arquear demasiado la zona lumbar.'
  }
];
const INITIAL_PLAN = {
  exercises: DEFAULT_EXERCISES.map((e, i) => ({ ...e, id: 'exercise-' + i })),
  routines: [1, 3, 5].map(day => ({
    id: 'routine-' + day,
    title: 'Cuerpo completo',
    day,
    items: DEFAULT_EXERCISES.map((e, i) => ({
      exerciseId: 'exercise-' + i,
      sets: i === 1 ? 4 : 3,
      reps: i === 1 || i === 2 ? 8 : 10
    }))
  }))
};
('use strict');
const $ = selector => document.querySelector(selector);
const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DATA_KEY = 'gymlog_plan_v2',
  KEY = 'gymlog_historial';
const text = (value, max) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const integer = (value, max = 1000) =>
  Number.isInteger(value) && value >= 1 && value <= max;

function validPlan(data) {
  return (
    data &&
    Array.isArray(data.exercises) &&
    Array.isArray(data.routines) &&
    data.exercises.every(
      e =>
        e &&
        text(e.id, 100) &&
        text(e.name, 100) &&
        text(e.muscle, 100) &&
        ['posture', 'breath', 'mistake'].every(k => text(e[k], 2000))
    ) &&
    new Set(data.exercises.map(e => e.id)).size === data.exercises.length &&
    data.routines.every(
      r =>
        r &&
        text(r.id, 100) &&
        text(r.title, 100) &&
        Number.isInteger(r.day) &&
        r.day >= 0 &&
        r.day <= 6 &&
        Array.isArray(r.items) &&
        r.items.length > 0 &&
        r.items.every(
          i =>
            i &&
            data.exercises.some(e => e.id === i.exerciseId) &&
            integer(i.sets) &&
            integer(i.reps)
        )
    ) &&
    new Set(data.routines.map(r => r.id)).size === data.routines.length
  );
}

function validRecords(rows) {
  return (
    Array.isArray(rows) &&
    rows.every(
      r =>
        r &&
        text(r.id, 100) &&
        text(r.exercise, 100) &&
        Number.isFinite(r.weight) &&
        r.weight >= 0 &&
        r.weight <= 1000 &&
        integer(r.reps) &&
        typeof r.date === 'string' &&
        Number.isFinite(Date.parse(r.date))
    ) &&
    new Set(rows.map(r => r.id)).size === rows.length
  );
}

let plan,
  records = [],
  storageHealthy = true;
function storageError(message) {
  $('#storage-error').hidden = false;
  $('#storage-error').textContent = message;
}
function message(value) {
  $('#message').textContent = value;
}
function readData(key, fallback, valid) {
  const saved = localStorage.getItem(key),
    data = saved === null ? fallback : JSON.parse(saved);
  if (!valid(data)) throw new Error('Datos inválidos');
  return data;
}

function writeData(key, data, valid) {
  if (!storageHealthy) {
    message(
      'No se puede guardar hasta resolver el problema de almacenamiento y recargar.'
    );
    return false;
  }
  if (!valid(data)) {
    message(
      'Revisa los campos: los textos no pueden estar vacíos y las cantidades deben ser válidas.'
    );
    return false;
  }
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    storageError(
      'No se pudo guardar el cambio. Conserva el formulario y revisa el espacio o los permisos del navegador.'
    );
    return false;
  }
}

function savePlan(next) {
  if (!writeData(DATA_KEY, next, validPlan)) return false;
  plan = next;
  render();
  return true;
}

function saveRecords(next) {
  if (!writeData(KEY, next, validRecords)) return false;
  records = next;
  return true;
}

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function button(label, action, className = 'secondary') {
  const b = node('button', label, className);
  b.type = 'button';
  b.addEventListener('click', action);
  return b;
}

function exerciseOptions(select, value) {
  select.replaceChildren(...plan.exercises.map(e => new Option(e.name, e.id)));
  if (value) select.value = value;
  select.disabled = !plan.exercises.length;
}

function renderRoutines() {
  const routines = plan.routines.filter(r => r.day === Number($('#day').value));
  $('#routine-count').textContent = `(${routines.length})`;
  const list = $('#routine-list');
  list.replaceChildren();
  if (!routines.length)
    list.append(
      node('p', 'No hay rutinas para este día. Crea una o elige otro día.', 'muted')
    );
  routines.forEach(r => {
    const card = node('article', undefined, 'panel routine-card');
    card.append(node('p', DAYS[r.day], 'eyebrow'), node('h3', r.title));
    r.items.forEach(item => {
      const exercise = plan.exercises.find(e => e.id === item.exerciseId);
      const block = node('div', undefined, 'routine-item');
      block.append(
        node('strong', exercise.name),
        node('p', `${item.sets} series · ${item.reps} repeticiones`),
        button('Iniciar Descanso (60s)', startTimer)
      );
      card.append(block);
    });
    const actions = node('div', undefined, 'actions');
    actions.append(
      button('Editar', () => editRoutine(r)),
      button(
        'Eliminar',
        () => {
          if (
            confirm(`¿Eliminar la rutina «${r.title}»?`) &&
            savePlan({
              ...plan,
              routines: plan.routines.filter(item => item.id !== r.id)
            })
          ) {
            if ($('#routine-form').elements.id.value === r.id)
              $('#routine-form').hidden = true;
            message('Rutina eliminada.');
          }
        },
        'danger'
      )
    );
    card.append(actions);
    list.append(card);
  });
  $('#new-routine').disabled = !plan.exercises.length;
}

function renderExercises() {
  const query = $('#search').value.trim().toLocaleLowerCase('es');
  const list = $('#exercise-list');
  list.replaceChildren();
  $('#exercise-count').textContent = `(${plan.exercises.length})`;
  plan.exercises
    .filter(e => `${e.name} ${e.muscle}`.toLocaleLowerCase('es').includes(query))
    .forEach(e => {
      const card = node('article', undefined, 'panel');
      card.append(node('p', e.muscle, 'eyebrow'), node('h3', e.name));
      const detail = node('details');
      detail.append(node('summary', 'Ver técnica'));
      for (const [key, label] of [
        ['posture', 'Postura'],
        ['breath', 'Respiración'],
        ['mistake', 'Error común']
      ]) {
        const p = node('p');
        p.append(node('strong', `${label}: `), document.createTextNode(e[key]));
        detail.append(p);
      }
      const actions = node('div', undefined, 'actions');
      actions.append(
        button('Editar', () => editExercise(e)),
        button('Eliminar', () => deleteExercise(e), 'danger')
      );
      card.append(detail, actions);
      list.append(card);
    });
  if (!list.children.length)
    list.append(
      node(
        'p',
        'No hay ejercicios que mostrar. Agrega uno o cambia tu búsqueda.',
        'muted'
      )
    );
}

function deleteExercise(exercise) {
  const used = plan.routines.some(r => r.items.some(i => i.exerciseId === exercise.id));
  if (
    !confirm(
      `¿Eliminar «${exercise.name}»? ${used ? 'Se quitará de las rutinas; las que queden vacías también se eliminarán. ' : ''}Las series registradas se conservarán.`
    )
  )
    return;
  const next = {
    ...plan,
    exercises: plan.exercises.filter(e => e.id !== exercise.id),
    routines: plan.routines
      .map(r => ({ ...r, items: r.items.filter(i => i.exerciseId !== exercise.id) }))
      .filter(r => r.items.length)
  };
  if (savePlan(next)) {
    $('#routine-form').hidden = true;
    if ($('#exercise-form').elements.id.value === exercise.id)
      $('#exercise-form').hidden = true;
    message('Ejercicio eliminado. El historial se conserva.');
  }
}

function render() {
  const selected = $('#exercise').value;
  exerciseOptions($('#exercise'), selected);
  if (!$('#exercise').value && plan.exercises.length) $('#exercise').selectedIndex = 0;
  $('#save-series').disabled = !plan.exercises.length;
  renderRoutines();
  renderExercises();
  renderHistory();
}

function addRow(item) {
  const row = node('div', undefined, 'routine-row');
  const field = (label, control) => {
    const wrapper = node('label', label);
    wrapper.append(control);
    row.append(wrapper);
  };
  const select = node('select');
  select.className = 'row-exercise';
  select.required = true;
  exerciseOptions(select, item?.exerciseId);
  field('Ejercicio', select);
  for (const [key, label] of [
    ['sets', 'Series'],
    ['reps', 'Repeticiones']
  ]) {
    const input = node('input');
    input.type = 'number';
    input.className = `row-${key}`;
    input.required = true;
    input.min = 1;
    input.max = 1000;
    input.step = 1;
    input.value = item?.[key] || (key === 'sets' ? 3 : 10);
    field(label, input);
  }
  row.append(button('Quitar', () => row.remove(), 'danger'));
  $('#routine-rows').append(row);
}

function editRoutine(routine) {
  const form = $('#routine-form');
  form.reset();
  form.elements.id.value = routine?.id || '';
  form.elements.title.value = routine?.title || '';
  form.elements.day.value = routine?.day ?? $('#day').value;
  $('#routine-form-title').textContent = routine ? 'Editar rutina' : 'Nueva rutina';
  $('#routine-rows').replaceChildren();
  (routine?.items || [undefined]).forEach(addRow);
  form.hidden = false;
  form.elements.title.focus();
}

function editExercise(exercise) {
  const form = $('#exercise-form');
  form.reset();
  for (const key of ['id', 'name', 'muscle', 'posture', 'breath', 'mistake'])
    form.elements[key].value = exercise?.[key] || '';
  $('#exercise-form-title').textContent = exercise
    ? 'Editar ejercicio'
    : 'Nuevo ejercicio';
  form.hidden = false;
  form.elements.name.focus();
}

function sameDay(date, today = new Date()) {
  const day = new Date(date);
  return (
    day.getFullYear() === today.getFullYear() &&
    day.getMonth() === today.getMonth() &&
    day.getDate() === today.getDate()
  );
}
function renderHistory() {
  const today = records.filter(row => sameDay(row.date));
  $('#series-count').textContent =
    `${today.length} ${today.length === 1 ? 'SERIE' : 'SERIES'}`;
  $('#history').replaceChildren();
  if (!today.length)
    $('#history').append(node('li', 'Tu primera serie de hoy empieza aquí.', 'muted'));
  today
    .slice()
    .reverse()
    .forEach(row => {
      const li = node('li'),
        info = node('div');
      info.append(
        node('strong', row.exercise),
        node(
          'small',
          `${row.weight} kg · ${row.reps} rep · ${new Date(row.date).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`
        )
      );
      li.append(
        info,
        button(
          'Eliminar',
          () => {
            if (saveRecords(records.filter(r => r.id !== row.id))) {
              renderHistory();
              message('Serie eliminada.');
            }
          },
          'danger'
        )
      );
      $('#history').append(li);
    });
}

function showView(view) {
  if (!['rutinas', 'registro', 'ejercicios'].includes(view)) view = 'rutinas';
  document.querySelectorAll('main > section').forEach(s => (s.hidden = s.id !== view));
  document.querySelectorAll('.bottom button').forEach(b => {
    if (b.dataset.view === view) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const heading = $(`#${view} h1`);
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  renderHistory();
}

function initialize() {
  try {
    plan = readData(DATA_KEY, INITIAL_PLAN, validPlan);
    records = readData(KEY, [], validRecords);
  } catch {
    plan ||= { exercises: [], routines: [] };
    storageHealthy = false;
    storageError(
      'No se pudieron leer tus datos. No se sobrescribirán. Revisa el almacenamiento antes de recargar.'
    );
  }
  DAYS.forEach((day, index) => {
    $('#day').add(new Option(day, index));
    $('#routine-day').add(new Option(day, index));
  });
  $('#day').value = new Date().getDay();
  $('#day').addEventListener('change', renderRoutines);
  $('#search').addEventListener('input', renderExercises);
  $('#new-routine').addEventListener('click', () => editRoutine());
  $('#new-exercise').addEventListener('click', () => editExercise());
  $('#add-row').addEventListener('click', () => addRow());
  $('#cancel-routine').addEventListener(
    'click',
    () => ($('#routine-form').hidden = true)
  );
  $('#cancel-exercise').addEventListener(
    'click',
    () => ($('#exercise-form').hidden = true)
  );
  $('#routine-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const routine = {
      id: form.elements.id.value || crypto.randomUUID(),
      title: form.elements.title.value.trim(),
      day: Number(form.elements.day.value),
      items: [...$('#routine-rows').children].map(row => ({
        exerciseId: row.querySelector('.row-exercise').value,
        sets: Number(row.querySelector('.row-sets').value),
        reps: Number(row.querySelector('.row-reps').value)
      }))
    };
    const next = {
      ...plan,
      routines: [...plan.routines.filter(r => r.id !== routine.id), routine]
    };
    if (savePlan(next)) {
      $('#day').value = routine.day;
      renderRoutines();
      form.hidden = true;
      message('Rutina guardada.');
    }
  });
  $('#exercise-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const exercise = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, v.trim()])
    );
    exercise.id ||= crypto.randomUUID();
    if (
      plan.exercises.some(
        e =>
          e.id !== exercise.id &&
          e.name.toLocaleLowerCase('es') === exercise.name.toLocaleLowerCase('es')
      )
    ) {
      message('Ya existe un ejercicio con ese nombre.');
      return;
    }
    if (
      savePlan({
        ...plan,
        exercises: plan.exercises.some(e => e.id === exercise.id)
          ? plan.exercises.map(e => (e.id === exercise.id ? exercise : e))
          : [...plan.exercises, exercise]
      })
    ) {
      $('#routine-form').hidden = true;
      form.hidden = true;
      message('Ejercicio guardado.');
    }
  });
  $('#log-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const exercise = plan.exercises.find(e => e.id === $('#exercise').value);
    if (!exercise) return;
    const row = {
      id: crypto.randomUUID(),
      exercise: exercise.name,
      weight: Number($('#weight').value),
      reps: Number($('#reps').value),
      date: new Date().toISOString()
    };
    if (saveRecords([...records, row])) {
      renderHistory();
      $('#form-message').textContent = 'Serie guardada. ¡Sigue así!';
      $('#reps').value = '';
      $('#reps').focus();
    }
  });
  document.querySelectorAll('[data-view]').forEach(b =>
    b.addEventListener('click', () => {
      location.hash = b.dataset.view;
    })
  );
  window.addEventListener('hashchange', () => showView(location.hash.slice(1)));
  window.addEventListener('storage', event => {
    if ([DATA_KEY, KEY, null].includes(event.key)) {
      try {
        plan = readData(DATA_KEY, INITIAL_PLAN, validPlan);
        records = readData(KEY, [], validRecords);
        $('#routine-form').hidden = true;
        $('#exercise-form').hidden = true;
        render();
      } catch {
        storageHealthy = false;
        storageError(
          'Los datos cambiaron en otra pestaña y no se pudieron leer. Recarga para revisarlos.'
        );
      }
    }
  });
  render();
  showView(location.hash.slice(1));
}

let audioContext,
  deadline = 0,
  timer;
function beep() {
  if (!audioContext || audioContext.state !== 'running') return;
  const oscillator = audioContext.createOscillator(),
    gain = audioContext.createGain();
  oscillator.frequency.value = 880;
  gain.gain.setValueAtTime(0.15, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.3);
}

function tick() {
  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  $('#countdown').textContent =
    `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  if (!seconds) {
    clearInterval(timer);
    deadline = 0;
    $('.timer').classList.add('done');
    $('#timer-message').textContent =
      '¡Descanso terminado! Vamos con la siguiente serie.';
    $('#cancel-timer').hidden = true;
    beep();
  }
}

function startTimer() {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (Audio) {
      audioContext ||= new Audio();
      audioContext.resume().catch(() => { });
    }
  } catch {
    /* El temporizador visual sigue funcionando sin audio. */
  }
  clearInterval(timer);
  deadline = Date.now() + 60000;
  $('.timer').classList.remove('done');
  $('#timer-message').textContent = 'Descanso en curso. Respira y recupera.';
  $('#cancel-timer').hidden = false;
  tick();
  timer = setInterval(tick, 250);
}

$('#cancel-timer').addEventListener('click', () => {
  clearInterval(timer);
  deadline = 0;
  $('#countdown').textContent = '01:00';
  $('#timer-message').textContent = 'Descanso cancelado.';
  $('#cancel-timer').hidden = true;
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (deadline) tick();
    renderHistory();
  }
});

let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  $('#install').hidden = false;
});
$('#install').addEventListener('click', async () => {
  if (!installPrompt) return;
  try {
    await installPrompt.prompt();
    await installPrompt.userChoice;
  } catch {
    message('Usa el menú del navegador para instalar.');
  } finally {
    installPrompt = null;
    $('#install').hidden = true;
  }
});
window.addEventListener('appinstalled', () => {
  $('#install').hidden = true;
  $('#install-help').textContent = 'GymLog instalado.';
});
let offlineReady = false;

function connectionStatus() {
  $('#offline-status').textContent = offlineReady
    ? navigator.onLine
      ? 'Lista para usar sin conexión.'
      : 'Sin conexión. Puedes consultar y guardar tus entrenamientos.'
    : 'Modo offline aún no preparado. Usa HTTPS o localhost.';
}
window.addEventListener('online', connectionStatus);
window.addEventListener('offline', connectionStatus);
window.addEventListener('load', async () => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    connectionStatus();
    return;
  }
  try {
    await navigator.serviceWorker.register('./service-worker.js');
    await navigator.serviceWorker.ready;
    offlineReady = true;
    connectionStatus();
  } catch {
    $('#offline-status').textContent =
      'No se pudo preparar el modo offline. Recarga con conexión.';
  }
});

initialize();
