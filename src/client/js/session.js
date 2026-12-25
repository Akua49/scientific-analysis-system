// Who is logged in. The token is the "pass" that the server checks.
export function saveSession(token, email) {
  localStorage.setItem('token', token);
  localStorage.setItem('email', email);
}

export function getToken() {
  return localStorage.getItem('token');
}

export function getEmail() {
  return localStorage.getItem('email') ?? '';
}

// The last finished check, so that the menu can open its report
export function saveLastReport(jobId, fileName) {
  localStorage.setItem('lastReport', JSON.stringify({ jobId, fileName }));
}

export function getLastReport() {
  return JSON.parse(localStorage.getItem('lastReport')); // null if there is none
}

export function logOut() {
  localStorage.removeItem('token');
  localStorage.removeItem('email');
  localStorage.removeItem('lastReport');
  location.replace('login.html');
}
