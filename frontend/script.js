const API = 'http://localhost:5000/api';

const loginBtn = document.getElementById('loginBtn');
const message = document.getElementById('message');

loginBtn.addEventListener('click', async function () {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  if (!email || !password) {
    message.style.color = 'red';
    message.textContent = 'Please enter email and password';
    return;
  }

  try {
    const response = await fetch(API + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    });

    const data = await response.json();

    if (!response.ok) {
      message.style.color = 'red';
      message.textContent = data.message;
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

        if (data.user.role === 'student') {
      window.location.href = 'student.html';
    } else {
      window.location.href = 'faculty.html';
    }
  } catch (err) {
    message.style.color = 'red';
    message.textContent = 'Cannot reach the server. Is it running?';
  }
});