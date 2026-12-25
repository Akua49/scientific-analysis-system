import { login, register } from './api.js';
import { getToken, saveSession } from './session.js';
import { t, initLanguage } from './i18n.js';

const MIN_PASSWORD = 8; // the server has the same rule

const $ = (id) => document.getElementById(id);

let mode = 'login';    // 'login' or 'register'
let errorKey = null;   // error of the whole form
let fieldErrors = {};  // for example { email: 'errorEmail' }

if (getToken()) location.replace('index.html'); // already logged in

// ---------- 1. Show the page ----------
function render() {
  const isLogin = mode === 'login';
  $('title').textContent = t(isLogin ? 'loginTitle' : 'registerTitle');
  document.title = `Scirevia – ${$('title').textContent}`;
  $('submit').textContent = t(isLogin ? 'loginButton' : 'registerButton');
  $('switch-question').textContent = t(isLogin ? 'noAccount' : 'haveAccount');
  $('switch-mode').textContent = t(isLogin ? 'registerButton' : 'loginButton');
  $('name-field').hidden = isLogin;
  // Tells the browser whether to fill in a saved password or offer a new one
  $('password').autocomplete = isLogin ? 'current-password' : 'new-password';
  renderErrors();
}

function renderErrors() {
  for (const field of ['name', 'email', 'password']) {
    const key = fieldErrors[field];
    $(`${field}-error`).textContent = key ? t(key) : '';
    $(field).setAttribute('aria-invalid', Boolean(key));
  }
  $('error').textContent = errorKey ? t(errorKey) : '';
  $('error').hidden = !errorKey;
}

$('switch-mode').addEventListener('click', () => {
  mode = mode === 'login' ? 'register' : 'login';
  errorKey = null;
  fieldErrors = {};
  render();
  $(mode === 'login' ? 'email' : 'name').focus();
});

$('show-password').addEventListener('change', (event) => {
  $('password').type = event.target.checked ? 'text' : 'password';
});

// ---------- 2. Check the fields ----------
function findFieldErrors(name, email, password) {
  const errors = {};
  if (mode === 'register' && !name) errors.name = 'errorName';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'errorEmail';
  if (!password) errors.password = 'errorPassword';
  else if (mode === 'register' && password.length < MIN_PASSWORD) errors.password = 'errorPasswordShort';
  return errors;
}

// ---------- 3. Send to the server ----------
$('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = $('name').value.trim();
  const email = $('email').value.trim();
  const password = $('password').value; // spaces may be part of the password

  errorKey = null;
  fieldErrors = findFieldErrors(name, email, password);
  renderErrors();
  const firstWrong = Object.keys(fieldErrors)[0];
  if (firstWrong) return $(firstWrong).focus();

  $('submit').disabled = true;
  $('switch-mode').disabled = true;
  try {
    if (mode === 'register') await register(name, email, password);
    const { token } = await login(email, password);
    saveSession(token, email);
    location.replace('index.html');
  } catch (error) {
    console.error(error);
    const errors = { 401: 'errorLogin', 409: 'errorEmailTaken' };
    errorKey = errors[error.status] ?? 'errorServer';
    renderErrors();
  } finally {
    $('submit').disabled = false;
    $('switch-mode').disabled = false;
  }
});

initLanguage(render);
