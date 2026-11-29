const API = 'http://localhost:5000/api';

const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

// If not logged in, or not faculty, send back to login page
if (!token || !user || user.role !== 'faculty') {
  window.location.href = 'index.html';
}

document.getElementById('userName').textContent = user.name;

document.getElementById('logoutBtn').addEventListener('click', function () {
  localStorage.clear();
  window.location.href = 'index.html';
});

// Create a new assignment
document.getElementById('createBtn').addEventListener('click', async function () {
  const title = document.getElementById('title').value;
  const description = document.getElementById('description').value;
  const due_date = document.getElementById('dueDate').value;
  const msg = document.getElementById('createMsg');

  if (!title) {
    msg.style.color = 'red';
    msg.textContent = 'Title is required';
    return;
  }

  const response = await fetch(API + '/assignments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token
    },
    body: JSON.stringify({ title: title, description: description, due_date: due_date || null })
  });
  const data = await response.json();

  msg.style.color = response.ok ? 'green' : 'red';
  msg.textContent = data.message;

  if (response.ok) {
    document.getElementById('title').value = '';
    document.getElementById('description').value = '';
    document.getElementById('dueDate').value = '';
  }
});

// Load all student submissions, each with a marks form
async function loadSubmissions() {
  const box = document.getElementById('submissionList');

  const response = await fetch(API + '/submissions/all', {
    headers: { Authorization: 'Bearer ' + token }
  });
  const submissions = await response.json();

  if (submissions.length === 0) {
    box.textContent = 'No submissions yet.';
    return;
  }

  box.innerHTML = '';
  submissions.forEach(function (s) {
    const when = new Date(s.submitted_at).toLocaleString();
    const card = document.createElement('div');
    card.className = 'card';

    let html =
      '<h3>' + s.title + '</h3>' +
      '<p><b>Student:</b> ' + s.student_name + ' (' + s.email + ')</p>' +
      '<p>File: ' + s.file_key + '</p>' +
      '<p>Submitted: ' + when + '</p>' +
      '<p>Status: <span class="badge ' + s.status + '">' + s.status + '</span></p>';

    if (s.status === 'submitted') {
      html +=
        '<input type="number" id="marks-' + s.id + '" placeholder="Marks (0-100)" min="0" max="100">' +
        '<input type="text" id="comments-' + s.id + '" placeholder="Comments">' +
        '<button onclick="giveFeedback(' + s.id + ')">Save Marks</button>' +
        '<p id="fbmsg-' + s.id + '"></p>';
    }

    card.innerHTML = html;
    box.appendChild(card);
  });
}

// Save marks and comments for one submission
async function giveFeedback(submissionId) {
  const marks = document.getElementById('marks-' + submissionId).value;
  const comments = document.getElementById('comments-' + submissionId).value;
  const msg = document.getElementById('fbmsg-' + submissionId);

  if (marks === '') {
    msg.style.color = 'red';
    msg.textContent = 'Please enter marks';
    return;
  }

  const response = await fetch(API + '/feedback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token
    },
    body: JSON.stringify({
      submission_id: submissionId,
      marks: Number(marks),
      comments: comments
    })
  });
  const data = await response.json();

  if (!response.ok) {
    msg.style.color = 'red';
    msg.textContent = data.message;
    return;
  }

  loadSubmissions();
}

loadSubmissions();