const API = 'http://localhost:5000/api';

const registerBtn = document.getElementById('registerBtn');
const message = document.getElementById('message');

registerBtn.addEventListener('click', async function () {
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;

  if (!name || !email || !password) {
    message.style.color = 'red';
    message.textContent = 'Please fill in all fields';
    return;
  }

  try {
    const response = await fetch(API + '/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, email: email, password: password, role: role })
    });

    const data = await response.json();

    if (!response.ok) {
      message.style.color = 'red';
      message.textContent = data.message;
      return;
    }

    message.style.color = 'green';
    message.textContent = 'Registered! Taking you to the login page...';

    setTimeout(function () {
      window.location.href = 'index.html';
    }, 1500);
  } catch (err) {
    message.style.color = 'red';
    message.textContent = 'Cannot reach the server. Is it running?';
  }
});