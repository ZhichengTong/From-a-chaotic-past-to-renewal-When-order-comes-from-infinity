'use strict';

// Repository paths and original file sizes. Both editions share a timeline.
const films = [
  {
    "key": "motivation",
    "label": "Motivation",
    "page": 2,
    "title": "Ancient Chinese Mythology",
    "summary": "Pangu splits the primordial chaos with a single blow. Nüwa repairs the sky with stones that become part of it. These two ancient Chinese myths inspire the questions of merger and capture.",
    "files": [
      [
        "00-Motivation/Ancient Chinese Mythology.mp4",
        159510958
      ]
    ]
  },
  {
    "key": "figure-1",
    "label": "Figure 1",
    "page": 10,
    "title": "A single collision",
    "summary": "The third body rises as the fourth descends from infinity. Trace their last approach, the instant of contact and the motion of the merged body.",
    "files": [
      [
        "01-Figure-1/Narration/figure-1-narrated-zh.mp4",
        98238528
      ],
      [
        "01-Figure-1/Music Only/figure-1-narrated-zh-music-only.mp4",
        100231192
      ]
    ]
  },
  {
    "key": "figure-2",
    "label": "Figure 2",
    "page": 11,
    "title": "An almost periodic future",
    "summary": "A chaotic sequence of flights gives way to a remarkable pattern after the merger. The distance between the two equal masses nearly repeats, yet it has no period.",
    "files": [
      [
        "02-Figure-2/Narration/figure-2-narrated-zh.mp4",
        135165092
      ],
      [
        "02-Figure-2/Music Only/figure-2-narrated-zh-music-only.mp4",
        139428156
      ]
    ]
  },
  {
    "key": "figure-3",
    "label": "Figure 3",
    "page": 12,
    "title": "Permanent capture",
    "summary": "The fourth body passes between the other three and stays bound without a collision. The motion of all four bodies approaches a quasi-periodic solution exponentially fast.",
    "files": [
      [
        "03-Figure-3/Narration/figure-3-narrated-zh.mp4",
        143206951
      ],
      [
        "03-Figure-3/Music Only/figure-3-narrated-zh-music-only.mp4",
        147930216
      ]
    ]
  },
  {
    "key": "figure-4",
    "label": "Figure 4",
    "page": 13,
    "title": "Two speeds, two outcomes",
    "summary": "Only the incoming speed of the fourth body changes. Of the two speeds studied, the higher leads to a merger and the lower to permanent capture. Without the fourth body, the triple has a chaotic future.",
    "files": [
      [
        "04-Figure-4/Narration/figure-4-narrated-zh.mp4",
        149728903
      ],
      [
        "04-Figure-4/Music Only/figure-4-narrated-zh-music-only.mp4",
        154180012
      ]
    ]
  }
];
const repository = 'ZhichengTong/From-a-chaotic-past-to-renewal-When-order-comes-from-infinity';
const media = 'https://media.githubusercontent.com/media/' + repository + '/main/';
const raw = 'https://github.com/' + repository + '/raw/refs/heads/main/';
const $ = selector => document.querySelector(selector);
const dialog = $('#player');
const video = $('video');
const bigPlay = $('.big-play');
const loading = $('.loading');
const errorText = $('#error');
const cards = [...document.querySelectorAll('.film')];
const editions = ['narration', 'music'];
let active = 0;
// Keep existing shared links intact. Only the initial library selection changes.
let audio = editions.indexOf('music');
let generation = 0;
let timer = 0;
let tipTimer = 0;

function hashOf(index, edition) {
  return '#' + films[index].key + ((index && edition) ? '-music' : '');
}

function address(hash) {
  for (let i = 0; i < films.length; i++) {
    for (let j = 0; j < films[i].files.length; j++) {
      if (hashOf(i, j) === hash) return [i, j];
    }
  }
}

function setDownload(link, index, edition) {
  const film = films[index];
  const [path, bytes] = film.files[edition];
  link.href = raw + encodeURI(path);
  link.download = path.split('/').pop();
  const size = Math.round(bytes / 1e6) + ' MB';
  const label = index ? (edition ? 'music only' : 'English narration') : 'opening film';
  link.querySelector('span').textContent = 'Download · ' + size;
  link.setAttribute('aria-label', 'Download ' + film.title + ', ' + label + ' (MP4, ' + size + ')');
  link.title = 'Download original MP4 · ' + size;
}

function selectAudio(edition) {
  audio = edition;
  document.querySelectorAll('[data-audio]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.audio === editions[edition]));
  });
  cards.forEach((card, index) => {
    const selected = index ? edition : 0;
    const link = card.querySelector('.watch');
    link.href = hashOf(index, selected);
    const label = index ? (selected ? ', music only' : ', English narration') : '';
    link.setAttribute('aria-label', 'Watch ' + films[index].title + label);
    setDownload(card.querySelector('.download'), index, selected);
  });
}

function clearWait() {
  clearTimeout(timer);
  clearTimeout(tipTimer);
  loading.hidden = true;
  loading.textContent = 'Loading video…';
}
function showWait() {
  clearWait();
  if (!video.paused && dialog.open) {
    timer = setTimeout(() => { if (!video.paused && !video.error) loading.hidden = false; }, 550);
    tipTimer = setTimeout(() => {
      if (!video.paused && !video.error && video.readyState < 3) {
        loading.textContent = 'Still buffering. You can also download the MP4 below.';
      }
    }, 12000);
  }
}
function handleError() {
  clearWait();
  if (!dialog.open || !video.error || !video.hasAttribute('src')) return;
  bigPlay.hidden = true;
  errorText.hidden = false;
}

async function play() {
  const turn = generation;
  errorText.hidden = true;
  bigPlay.hidden = true;
  try {
    await video.play();
  } catch (e) {
    if (turn !== generation || e.name === 'AbortError') return;
    clearWait();
    if (e.name === 'NotAllowedError') bigPlay.hidden = false;
    else errorText.hidden = false;
  }
}

function release() {
  ++generation;
  clearWait();
  video.onloadedmetadata = null;
  video.pause();
  video.removeAttribute('src');
  video.load();
}

function showFilm(index, edition, autoplay, resume = 0, useRaw = false) {
  release();
  const film = films[index];
  active = index;
  if (index) selectAudio(edition);
  $('#film-index').textContent = film.label;
  $('#film-name').textContent = film.title;
  $('#synopsis').textContent = film.summary;
  const reference = $('#paper-ref');
  reference.href = 'paper.pdf#page=' + film.page;
  reference.querySelector('span').textContent = 'Paper, p. ' + film.page;
  reference.setAttribute('aria-label', 'Read ' + film.label + ' on page ' + film.page + ' of the paper (PDF, opens in a new tab)');
  $('.options .choice').hidden = !index;
  $('.original').hidden = !!index;
  setDownload($('.options .download'), index, edition);
  $('.count').textContent = (index + 1) + ' of ' + films.length;
  $('.prev').disabled = index === 0;
  $('.next').disabled = index === films.length - 1;
  bigPlay.hidden = autoplay;
  errorText.hidden = true;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  const turn = generation;
  video.poster = 'assets/' + film.key + '.webp';
  video.setAttribute('aria-label', film.title + (index ? (edition ? ', music only' : ', English narration') : ''));
  video.preload = resume > 0 ? 'metadata' : 'none';
  video.onloadedmetadata = () => {
    if (turn !== generation) return;
    if (resume > 0) video.currentTime = Math.max(0, Math.min(resume, video.duration - 0.15));
  };
  video.src = (useRaw ? raw : media) + encodeURI(film.files[edition][0]);
  if (autoplay) play();
}

function openFromCard(event) {
  if (event.button !== 0 || event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return;
  const hash = event.currentTarget.hash;
  const route = address(hash);
  if (!route) return;
  event.preventDefault();
  history.pushState({fromLibrary:true}, '', hash);
  showFilm(...route, true);
}

function syncRoute() {
  const route = address(location.hash);
  if (route) showFilm(...route, false);
  else if (dialog.open) dialog.close();
}
function closeViewer() {
  if (!dialog.open) return;
  dialog.close();
  if (history.state?.fromLibrary) history.back();
  else {
    history.replaceState(null, '', '#videos');
    $('#videos').scrollIntoView({block:'start', behavior:'instant'});
  }
}

function changeEdition(event) {
  const next = editions.indexOf(event.currentTarget.dataset.audio);
  if (next === audio) return;
  if (!dialog.open) selectAudio(next);
  else if (active) {
    const resume = video.ended ? 0 : video.currentTime;
    const wasPlaying = !video.paused;
    history.replaceState(history.state, '', hashOf(active, next));
    showFilm(active, next, wasPlaying, resume);
  }
}
function moveBy(offset) {
  const next = active + offset;
  if (next < 0 || next >= films.length) return;
  const edition = next ? audio : 0;
  history.replaceState(history.state, '', hashOf(next, edition));
  showFilm(next, edition, true);
}

document.querySelectorAll('.watch,.primary').forEach(link => link.addEventListener('click', openFromCard));
document.querySelectorAll('[data-audio]').forEach(button => button.addEventListener('click', changeEdition));
$('.dismiss').addEventListener('click', closeViewer);
$('.prev').addEventListener('click', () => moveBy(-1));
$('.next').addEventListener('click', () => moveBy(1));
$('.retry').addEventListener('click', () => showFilm(active, active ? audio : 0, true, video.currentTime, true));
bigPlay.addEventListener('click', play);
dialog.addEventListener('cancel', e => { e.preventDefault(); closeViewer(); });
dialog.addEventListener('click', e => { if (e.target === dialog) closeViewer(); });
dialog.addEventListener('close', () => { if (!dialog.open) release(); });
video.addEventListener('error', handleError);
video.addEventListener('play', () => { bigPlay.hidden = true; showWait(); });
video.addEventListener('playing', () => { clearWait(); errorText.hidden = true; });
video.addEventListener('waiting', showWait);
video.addEventListener('pause', clearWait);
video.addEventListener('ended', () => { bigPlay.hidden = false; });
window.addEventListener('hashchange', syncRoute);
selectAudio(audio);
syncRoute();
