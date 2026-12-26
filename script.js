// កែព័ត៌មាននៅទីនេះ
const config = {
  groom: 'ឈឺន មុនីសុភក្រ្តា',
  bride: 'ផាត សុភីឡែន',
  date: '2027-02-14T07:00:00+07:00',
  dateText: 'ថ្ងៃអាទិត្យ ទី១៤ ខែកុម្ភៈ ឆ្នាំ២០២៧',
  venue: 'គេហដ្ឋានខាងស្រី ភ្នំពេញ',
  mapUrl: 'https://maps.google.com/?q=Phnom+Penh',
  schedule: [
    ['០៧:០០', 'ជួបជុំភ្ញៀវកិត្តិយស'],
    ['០៧:៣០', 'ហែជំនូន'],
    ['០៩:០០', 'ពិធីបំពាក់ចិញ្ចៀន'],
    ['១១:៣០', 'អញ្ជើញពិសាអាហារ'],
  ],
};

const $ = (id) => document.getElementById(id);

document.querySelectorAll('[data-field]').forEach((el) => {
  el.textContent = config[el.dataset.field];
});
$('mapLink').href = config.mapUrl;

function addSchedule(list, time, event) {
  const li = document.createElement('li');
  const b = document.createElement('b');
  const span = document.createElement('span');
  b.textContent = time;
  span.textContent = event; // textContent/append ការពារ XSS
  li.append(b, span);
  list.append(li);
}

function addWish(list, name, msg) {
  const li = document.createElement('li');
  const p = document.createElement('p');
  const b = document.createElement('b');
  p.textContent = msg;
  b.textContent = '— ' + name;
  li.append(p, b);
  list.append(li);
}
config.schedule.forEach(([time, event]) => addSchedule($('schedule'), time, event));

// ឈ្មោះភ្ញៀវពី URL: index.html?to=សុខា
const to = new URLSearchParams(location.search).get('to');
if (to) $('guest').textContent = to;

$('openBtn').addEventListener('click', () => {
  $('cover').classList.add('open');
  document.body.classList.remove('locked');
  setInterval(dropPetal, 500);
  $('musicBtn').hidden = false;
  playMusic();
});

function dropPetal() {
  const p = document.createElement('span');
  p.className = 'petal';
  p.style.left = Math.random() * 100 + 'vw';
  p.style.animationDuration = 5 + Math.random() * 5 + 's';
  p.addEventListener('animationend', () => p.remove());
  document.body.append(p);
}

function tick() {
  const diff = Math.max(0, new Date(config.date) - Date.now()) / 1000;
  $('d').textContent = Math.floor(diff / 86400);
  $('h').textContent = Math.floor(diff / 3600) % 24;
  $('m').textContent = Math.floor(diff / 60) % 60;
  $('s').textContent = Math.floor(diff) % 60;
}
tick();
setInterval(tick, 1000);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => e.isIntersecting && e.target.classList.add('show'));
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ពាក្យជូនពរ រក្សាទុកតែក្នុង browser នេះ (localStorage)
let wishes = [];
try { wishes = JSON.parse(localStorage.getItem('wishes')) || []; } catch {}
wishes.forEach((w) => addWish($('wishes'), w.name, w.msg));

$('wishForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const w = { name: $('name').value.trim(), msg: $('msg').value.trim() };
  if (!w.name || !w.msg) return;
  wishes.push(w);
  try { localStorage.setItem('wishes', JSON.stringify(wishes)); } catch {}
  addWish($('wishes'), w.name, w.msg);
  e.target.reset();
});

// ភ្លេង
function syncMusicBtn() {
  const playing = !$('music').paused;
  document.body.classList.toggle('music-playing', playing);
  $('musicBtn').setAttribute('aria-pressed', String(playing));
}
function playMusic() {
  $('music').play().then(syncMusicBtn).catch(() => console.warn('ចាក់ភ្លេងមិនបាន សូមពិនិត្យ file music.mp3'));
}
$('musicBtn').addEventListener('click', () => {
  if ($('music').paused) playMusic();
  else { $('music').pause(); syncMusicBtn(); }
});
$('music').addEventListener('play', syncMusicBtn);
$('music').addEventListener('pause', syncMusicBtn);
