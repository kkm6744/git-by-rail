import { activityStats, ticketSvg } from './ticket.mjs';
import { demoCalendar, fromCalendar, fromDates, today, validLogin, maxBytes } from './calendar.mjs';
import { palettes } from './palettes.mjs';
import { render } from './render.mjs';
import { Player } from './player.mjs';
import { workflow, markdown } from './workflow.mjs';
import { chinese, english } from './language.mjs';
import { demoOptions, demoLink } from './demo.mjs';

const element = id => document.getElementById(id);
const select = query => Array.from(document.querySelectorAll(query));
const query = new URLSearchParams(location.search);
const options = demoOptions(query);
let calendar = demoCalendar();
let source = 'sample';
let zh = query.has('lang') ? query.get('lang') === 'zh' : navigator.language.startsWith('zh');
let noticeTimer;
const text = key => (zh ? chinese : english)[key];
const player = new Player(element('player'), text);
let selectedWeek = null;

function notify(key) {
  const notice = element('notice');
  const container = document.querySelector('dialog[open]') || document.body;
  container.append(notice);
  notice.textContent = text(key);
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 2700);
}

function objectURL(data, type) {
  return URL.createObjectURL(new Blob([data], { type }));
}

function download(data, type, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function weekDescription(index, levels) {
  const n = levels.filter(Boolean).length;
  const label = zh ? `第 ${index + 1} 周 · ${n} 天有活动` : `Week ${index + 1} · ${n} active ${n === 1 ? 'day' : 'days'}`;
  if (!calendar.start) return label;
  const first = Date.parse(calendar.start) + index * 7 * 86400000;
  return label + ' · ' + new Date(first).toISOString().slice(0, 10);
}

function light(level) {
  const cell = document.createElement('i');
  cell.style.setProperty('--level', palettes[options.theme].lights[level]);
  return cell;
}

function labelWeek(index) {
  selectedWeek = index;
  const weeks = element('weeks');
  weeks.querySelector('.selected')?.classList.remove('selected');
  const selected = weeks.children[index];
  selected?.classList.add('selected');
  element('weekLabel').textContent = selected?.title ??
    (calendar.start ? calendar.start + ' — ' + calendar.end : text('click'));
}

function timetable() {
  const { levels } = calendar;
  element('source').textContent = text(source);
  const { active, best } = activityStats(levels);
  element('active').textContent = active;
  element('streak').textContent = best;
  element('lights').replaceChildren(...[0, 1, 2, 3, 4].map(light));
  const weeks = element('weeks');
  weeks.replaceChildren();
  for (let index = 0; index < 52; index++) {
    const windows = levels.slice(index * 7, index * 7 + 7);
    const button = document.createElement('button');
    const label = weekDescription(index, windows);
    button.setAttribute('aria-label', label);
    button.title = label;
    button.append(...windows.map(light));
    button.onclick = () => {
      player.centerWeek(index);
      labelWeek(index);
    };
    weeks.append(button);
  }
  labelWeek(selectedWeek);
}

function update(restart = false) {
  if (restart) selectedWeek = null;
  element('speed').textContent = { slow: '0.67×', normal: '1×', fast: '1.54×' }[options.speed];
  element('picture').classList.toggle('with-strip', options.strip);
  element('strip').setAttribute('aria-pressed', options.strip);
  player.show(calendar.levels, options, restart);
  timetable();
  for (const button of select('[data-theme]')) {
    button.setAttribute('aria-pressed', button.dataset.theme === options.theme);
  }
  updateRecipe();
}

function updateRecipe() {
  element('recipe').textContent = workflow(options.theme, options.speed, options.strip, element('dailyTicket').checked);
}

function buildThemes() {
  for (const theme of ['midnight', 'alpine', 'ember', 'aurora']) {
    const button = document.createElement('button');
    const img = document.createElement('img');
    img.alt = '';
    img.src = objectURL(render(demoCalendar().levels, { theme, still: true }), 'image/svg+xml');
    img.onload = () => URL.revokeObjectURL(img.src);
    button.dataset.theme = theme;
    button.innerHTML = `<span data-t="${theme}">${english[theme]}</span><svg><use href="#check"/></svg>`;
    button.prepend(img);
    button.onclick = () => {
      if (theme === options.theme) return;
      options.theme = theme;
      update(selectedWeek === null);
    };
    document.querySelector('.themes').append(button);
  }
}

function translate() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  for (const node of select('[data-t]')) {
    const key = node.dataset.t;
    english[key] ??= node.textContent;
    node.textContent = text(key);
  }
  for (const node of select('[data-title]')) {
    node.title = text(node.dataset.title);
    node.setAttribute('aria-label', node.title);
  }
  document.querySelector('.github').setAttribute('aria-label', text('star'));
  document.querySelector('.themes').setAttribute('aria-label', text('theme'));
  element('player').setAttribute('aria-label', text('preview'));
  element('language').textContent = zh ? 'EN' : '中文';
  player.label();
  timetable();
}

function setTab(profile) {
  element('gitTab').setAttribute('aria-pressed', !profile);
  element('profileTab').setAttribute('aria-pressed', profile);
  element('gitPanel').hidden = profile;
  element('profilePanel').hidden = !profile;
  element('error').textContent = '';
}

function load(data, name) {
  calendar = data;
  source = name;
  update(true);
  element('importer').close();
  element('dates').value = '';
  element('login').value = '';
  notify('dataLoaded');
}

async function readFile(file) {
  if (!file) return;
  if (file.size > maxBytes) {
    element('error').textContent = text('large');
    return;
  }
  try {
    const html = await file.text();
    if (!element('importer').open || element('profilePanel').hidden) return;
    load(fromCalendar(html), 'calendarSource');
  } catch {
    element('error').textContent = text('badFile');
  }
}

function setupImport() {
  element('gitTab').onclick = () => setTab(false);
  element('profileTab').onclick = () => setTab(true);
  element('end').value = today();
  element('apply').onclick = () => {
    try {
      load(fromDates(element('dates').value, element('end').value), 'datesSource');
    } catch {
      element('error').textContent = text('invalid');
    }
  };
  element('username').onsubmit = event => {
    event.preventDefault();
    const login = element('login').value.trim();
    if (!validLogin(login)) {
      element('error').textContent = text('invalidLogin');
      return;
    }
    element('error').textContent = '';
    window.open(`https://github.com/users/${login}/contributions`, '_blank', 'noopener,noreferrer');
  };
  const drop = element('drop');
  drop.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      element('file').click();
    }
  };
  drop.ondragover = event => {
    event.preventDefault();
    drop.classList.add('drag');
  };
  drop.ondragleave = () => drop.classList.remove('drag');
  drop.ondrop = event => {
    event.preventDefault();
    drop.classList.remove('drag');
    readFile(event.dataTransfer.files[0]);
  };
  element('file').onchange = event => {
    readFile(event.target.files[0]);
    event.target.value = '';
  };
}

function setupSharing() {
  const dialog = element('sharing');
  const preview = element('sharePreview');
  const link = element('shareLink');
  element('shareDemo').onclick = () => {
    link.textContent = demoLink(options);
    preview.src = objectURL(render(demoCalendar().levels, options), 'image/svg+xml');
    dialog.showModal();
  };
  dialog.onclose = () => {
    URL.revokeObjectURL(preview.src);
    preview.removeAttribute('src');
  };
  const send = element('sendDemo');
  send.hidden = typeof navigator.share !== 'function';
  send.onclick = async () => {
    try {
      await navigator.share({ title: 'Git by Rail', text: text('shareText'), url: link.textContent });
    } catch (error) {
      if (error.name !== 'AbortError') notify('shareFailed');
    }
  };
}

function setupDialogs() {
  element('markdown').textContent = markdown;
  for (const b of select('[data-dialog]')) b.onclick = () => {
    element('error').textContent = '';
    element(b.dataset.dialog).showModal();
  };
  for (const b of select('[data-close]')) b.onclick = () => b.closest('dialog').close();
  for (const b of select('[data-copy]')) b.onclick = async () => {
    const target = element(b.dataset.copy);
    try {
      await navigator.clipboard.writeText(target.textContent);
      notify('copied');
    } catch {
      if (target.closest('details')) target.closest('details').open = true;
      getSelection().selectAllChildren(target);
      notify('failed');
    }
  };
  element('dailyTicket').onchange = updateRecipe;
  element('saveWorkflow').onclick = () => download(element('recipe').textContent, 'text/plain', 'rail.yml');
}

function start() {
  buildThemes();
  setupImport();
  setupDialogs();
  setupSharing();
  element('seek').addEventListener('input', () => labelWeek(null));
  for (const id of ['toggle', 'reset']) element(id).addEventListener('click', () => labelWeek(null));
  element('language').onclick = () => {
    zh = !zh;
    translate();
  };
  element('shuffleButton').onclick = () => {
    calendar = demoCalendar(Math.floor(Math.random() * 2 ** 32));
    source = 'sample';
    update(true);
    notify('sampleChanged');
  };
  element('speed').onclick = () => {
    options.speed = { slow: 'normal', normal: 'fast', fast: 'slow' }[options.speed];
    update();
  };
  element('strip').onclick = () => {
    options.strip = !options.strip;
    update();
  };
  element('save').onclick = () => {
    download(render(calendar.levels, options) + '\n', 'image/svg+xml', 'git-by-rail.svg');
    notify('saved');
  };
  element('ticketSvg').onclick = () => {
    download(ticketSvg(calendar, options, zh) + '\n', 'image/svg+xml', 'rail-ticket.svg');
  };
  for (const id of ['png', 'ticket']) {
    const png = element(id);
    png.onclick = async () => {
      png.disabled = true;
      try {
        const ticket = id === 'ticket' ? { calendar, lights: palettes[options.theme].lights, zh } : null;
        download(await player.snapshot(ticket), 'image/png', ticket ? 'rail-ticket.png' : 'git-by-rail.png');
        notify('pngSaved');
      } catch {
        notify('pngFailed');
      } finally {
        png.disabled = false;
      }
    };
  }
  translate();
  update(true);
  if (location.hash === '#import') element('importer').showModal();
  if (location.hash === '#readme') element('guide').showModal();
}

start();
