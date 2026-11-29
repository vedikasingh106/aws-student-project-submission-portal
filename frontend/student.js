const API = 'http://localhost:5000/api';

const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

// If not logged in, or not a student, send back to login page
if (!token || !user || user.role !== 'student') {
  window.location.href = 'index.html';
}

document.getElementById('userName').textContent = user.name;

document.getElementById('logoutBtn').addEventListener('click', function () {
  localStorage.clear();
  window.location.href = 'index.html';
});

// Load the list of assignments, each with an upload form
async function loadAssignments() {
  const box = document.getElementById('assignmentList');
  const response = await fetch(API + '/assignments', {
    headers: { Authorization: 'Bearer ' + token }
  });
  const assignments = await response.json();

  if (assignments.length === 0) {
    box.textContent = 'No assignments yet.';
    return;
  }

  box.innerHTML = '';
  assignments.forEach(function (a) {
    const due = a.due_date ? a.due_date.split('T')[0] : 'No due date';
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML =
      '<h3>' + a.title + '</h3>' +
      '<p>' + (a.description || '') + '</p>' +
      '<p><b>Due:</b> ' + due + '</p>' +
      '<input type="file" id="file-' + a.id + '">' +
      '<br><button onclick="uploadFile(' + a.id + ')">Upload</button>' +
      '<p id="msg-' + a.id + '"></p>';
    box.appendChild(card);
  });
}

// Load this student's own submissions, with marks if reviewed
async function loadSubmissions() {
  const box = document.getElementById('submissionList');

  const subRes = await fetch(API + '/submissions/my', {
    headers: { Authorization: 'Bearer ' + token }
  });
  const submissions = await subRes.json();

  const fbRes = await fetch(API + '/feedback/my', {
    headers: { Authorization: 'Bearer ' + token }
  });
  const feedback = await fbRes.json();

  if (submissions.length === 0) {
    box.textContent = 'You have not submitted anything yet.';
    return;
  }

  box.innerHTML = '';
  submissions.forEach(function (s) {
    const fb = feedback.find(function (f) { return f.title === s.title; });
    const when = new Date(s.submitted_at).toLocaleString();
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML =
      '<h3>' + s.title + '</h3>' +
      '<p>File: ' + s.file_key + '</p>' +
      '<p>Submitted: ' + when + '</p>' +
      '<p>Status: <span class="badge ' + s.status + '">' + s.status + '</span></p>' +
      (fb ? '<p><b>Marks:</b> ' + fb.marks + '/100</p><p><b>Comments:</b> ' + (fb.comments || '') + '</p>' : '');
    box.appendChild(card);
  });
}

// Upload a file for one assignment
async function uploadFile(assignmentId) {
  const fileInput = document.getElementById('file-' + assignmentId);
  const msg = document.getElementById('msg-' + assignmentId);

  if (fileInput.files.length === 0) {
    msg.style.color = 'red';
    msg.textContent = 'Please choose a file first';
    return;
  }

  const formData = new FormData();
  formData.append('assignment_id', assignmentId);
  formData.append('file', fileInput.files[0]);

  const response = await fetch(API + '/submissions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    body: formData
  });
  const data = await response.json();

  if (!response.ok) {
    msg.style.color = 'red';
    msg.textContent = data.message;
    return;
  }

  msg.style.color = 'green';
  msg.textContent = data.message;
  loadSubmissions();
}

loadAssignments();
loadSubmissions();