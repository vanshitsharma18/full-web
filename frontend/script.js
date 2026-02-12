const API = "http://localhost:5000/users";

// Add user
async function addUser() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });

  loadUsers();
}

// Load users
async function loadUsers() {
  const res = await fetch(API);
  const users = await res.json();

  const list = document.getElementById("userList");
  list.innerHTML = "";

  users.forEach(u => {
    const li = document.createElement("li");
    li.textContent = `${u.name} - ${u.email}`;
    list.appendChild(li);
  });
}

// Load on start
loadUsers();
