// Runs before the page is shown: without a token the user goes to the login page
try {
  if (!localStorage.getItem('token')) location.replace('login.html');
} catch {
  location.replace('login.html');
}
