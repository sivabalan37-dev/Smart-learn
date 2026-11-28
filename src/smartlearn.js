import './smartlearn.css';
import { createPinRecord, isPasscodeValid, verifyPin } from './pin-gate.js';
import { SnakeGame } from './snake.js';

const $ = selector => document.querySelector(selector);
const PIN_KEY = 'smartlearn.chat.pin.v1';
const SESSION_KEY = 'smartlearn.chat.unlocked.v1';

const heroFrame = $('#hero-frame');
const chatFrame = $('#chat-frame');
const chatModal = $('#chat-modal');
const pinModal = $('#pin-modal');
const snake = new SnakeGame({
  canvas: $('#snake-canvas'),
  scoreNode: $('#snake-score'),
  bestNode: $('#snake-best'),
  statusNode: $('#snake-status')
});

let activeView = 'home';
let pinMode = 'setup';
let lockWasOpenedFromChat = false;
let heroFrameLoaded = false;
let heroPausePending = false;
let chatLoaded = false;

function readPinRecord() {
  try { return JSON.parse(localStorage.getItem(PIN_KEY) || 'null'); }
  catch { return null; }
}

function setView(name) {
  if (!['home', 'hero', 'snake'].includes(name)) return;
  const previousView = activeView;
  if (previousView === 'hero' && name !== 'hero') postToHero('SMARTLEARN_PAUSE_FOR_CHAT');
  if (previousView === 'snake' && name !== 'snake') snake.pauseForChat();

  activeView = name;
  document.querySelectorAll('.app-view').forEach(section => {
    section.classList.toggle('active', section.id === (name + '-view'));
  });
  document.querySelectorAll('.nav-item[data-view]').forEach(button => {
    button.classList.toggle('active', button.dataset.view === name);
  });
  $('#page-title').textContent = name === 'home' ? 'Welcome to Smart Learn'
    : name === 'hero' ? 'Hero Run' : 'Nokia Snake';

  if (name === 'hero') {
    if (!heroFrame.dataset.loadedOnce) {
      heroFrame.src = './apps/hero-run/index.html';
      heroFrame.dataset.loadedOnce = '1';
    } else if (previousView !== 'hero') {
      postToHero('SMARTLEARN_RESUME_AFTER_CHAT');
    }
  }
  if (name === 'snake') {
    if (previousView !== 'snake') snake.resumeAfterChat();
    snake.draw();
  }
}

function postToHero(type) {
  if (heroFrameLoaded && heroFrame.contentWindow) {
    heroFrame.contentWindow.postMessage({ type }, window.location.origin);
  } else if (type === 'SMARTLEARN_PAUSE_FOR_CHAT') {
    heroPausePending = true;
  }
}

function pauseActiveGameForChat() {
  if (activeView === 'hero') postToHero('SMARTLEARN_PAUSE_FOR_CHAT');
  if (activeView === 'snake') snake.pauseForChat();
}

function resumeActiveGameAfterChat() {
  if (activeView === 'hero') {
    postToHero('SMARTLEARN_RESUME_AFTER_CHAT');
    heroPausePending = false;
  }
  if (activeView === 'snake') snake.resumeAfterChat();
}

heroFrame.addEventListener('load', () => {
  heroFrameLoaded = true;
  if (heroPausePending) postToHero('SMARTLEARN_PAUSE_FOR_CHAT');
});

function setPinMode(mode) {
  pinMode = mode;
  $('#pin-error').textContent = '';
  $('#pin-current').value = '';
  $('#pin-new').value = '';
  $('#pin-confirm').value = '';
  const isSetup = mode === 'setup';
  $('#pin-current-wrap').classList.toggle('hidden', isSetup);
  $('#pin-new-wrap').classList.toggle('hidden', mode === 'unlock');
  $('#pin-confirm-wrap').classList.toggle('hidden', mode === 'unlock');
  $('#pin-title').textContent = isSetup ? 'Set your chat PIN'
    : mode === 'change' ? 'Change your chat PIN' : 'Unlock Kakarot Chat';
  $('#pin-description').textContent = isSetup
    ? 'Create a passcode with at least 6 characters. Smart Learn stores a salted PBKDF2-SHA256 hash, not the original passcode.'
    : mode === 'change' ? 'Confirm your current passcode, then choose a new one.'
    : 'Enter your passcode to open Kakarot Chat on this device.';
  $('#pin-submit').textContent = isSetup ? 'Save PIN and open chat'
    : mode === 'change' ? 'Update PIN' : 'Unlock chat';
  pinModal.classList.remove('hidden');
  (mode === 'change' ? $('#pin-current') : isSetup ? $('#pin-new') : $('#pin-current')).focus();
}

function showChatOverlay() {
  pinModal.classList.add('hidden');
  if (!chatLoaded) {
    chatFrame.src = './apps/kakarot-chat/index.html';
    chatLoaded = true;
  }
  chatModal.classList.remove('hidden');
  $('#close-chat-button').focus();
}

function openChat() {
  lockWasOpenedFromChat = false;
  pauseActiveGameForChat();
  if (sessionStorage.getItem(SESSION_KEY) === '1') showChatOverlay();
  else setPinMode(readPinRecord() ? 'unlock' : 'setup');
}

function cancelPin() {
  pinModal.classList.add('hidden');
  if (lockWasOpenedFromChat) {
    chatModal.classList.remove('hidden');
    lockWasOpenedFromChat = false;
  } else resumeActiveGameAfterChat();
}

function closeChat() {
  chatModal.classList.add('hidden');
  resumeActiveGameAfterChat();
}

function lockChatSession() {
  sessionStorage.removeItem(SESSION_KEY);
  closeChat();
}

$('#pin-form').addEventListener('submit', async event => {
  event.preventDefault();
  const current = $('#pin-current').value;
  const next = $('#pin-new').value;
  const confirm = $('#pin-confirm').value;
  const record = readPinRecord();
  const submit = $('#pin-submit');
  submit.disabled = true;
  $('#pin-error').textContent = '';
  try {
    if (pinMode === 'unlock') {
      if (!(await verifyPin(current, record))) throw new Error('That passcode did not match. Try again.');
      sessionStorage.setItem(SESSION_KEY, '1');
      showChatOverlay();
    } else {
      if (pinMode === 'change' && !(await verifyPin(current, record))) {
        throw new Error('Your current passcode is incorrect.');
      }
      if (!isPasscodeValid(next)) throw new Error('Use a passcode between 6 and 64 characters.');
      if (next !== confirm) throw new Error('The new passcodes do not match.');
      localStorage.setItem(PIN_KEY, JSON.stringify(await createPinRecord(next)));
      sessionStorage.setItem(SESSION_KEY, '1');
      showChatOverlay();
    }
    lockWasOpenedFromChat = false;
  } catch (error) {
    $('#pin-error').textContent = error instanceof Error ? error.message : 'Could not verify the passcode.';
  } finally { submit.disabled = false; }
});

$('#pin-cancel').addEventListener('click', cancelPin);
$('#close-chat-button').addEventListener('click', closeChat);
$('#lock-session-button').addEventListener('click', lockChatSession);
$('#change-pin-button').addEventListener('click', () => {
  lockWasOpenedFromChat = true;
  chatModal.classList.add('hidden');
  setPinMode('change');
});

document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => setView(button.dataset.view));
});
document.querySelectorAll('[data-action="open-chat"]').forEach(button => {
  button.addEventListener('click', openChat);
});

$('#snake-start').addEventListener('click', () => snake.start());
$('#snake-pause').addEventListener('click', () => snake.togglePause());
document.querySelectorAll('[data-dir]').forEach(button => {
  button.addEventListener('click', () => snake.setDirection(button.dataset.dir));
});

window.addEventListener('keydown', event => {
  if (!pinModal.classList.contains('hidden')) {
    if (event.key === 'Escape') cancelPin();
    return;
  }
  if (!chatModal.classList.contains('hidden')) {
    if (event.key === 'Escape') closeChat();
    return;
  }
  const keyMap = {
    ArrowUp: 'up', w: 'up', W: 'up',
    ArrowDown: 'down', s: 'down', S: 'down',
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right'
  };
  if (keyMap[event.key] && activeView === 'snake') {
    event.preventDefault();
    snake.setDirection(keyMap[event.key]);
  }
});

let swipeStart = null;
$('#snake-canvas').addEventListener('pointerdown', event => {
  swipeStart = { x: event.clientX, y: event.clientY };
});
$('#snake-canvas').addEventListener('pointerup', event => {
  if (!swipeStart) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
  snake.setDirection(Math.abs(dx) > Math.abs(dy)
    ? (dx > 0 ? 'right' : 'left')
    : (dy > 0 ? 'down' : 'up'));
});

window.addEventListener('pagehide', () => snake.destroy());
setView('home');
