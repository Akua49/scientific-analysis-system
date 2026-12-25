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

export function logOut() {
  localStorage.removeItem('token');
  localStorage.removeItem('email');
  location.replace('login.html');
}
