const API_URL = "http://localhost:3000/api/todos";

const form = document.getElementById("todo-form");
const titleInput = document.getElementById("title");
const list = document.getElementById("todo-list");
const message = document.getElementById("message");
const counter = document.getElementById("counter");

function showMessage(text = "") {
  message.textContent = text;
}

function showCounter(tasks) {
  const done = tasks.filter((t) => t.completed).length;
  counter.textContent = `${tasks.length} tache(s), ${done} terminee(s)`;
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = `todo-item ${task.completed ? "done" : ""}`;
  li.dataset.id = task.id;
  li.innerHTML = `
    <div class="todo-main">
      <input type="checkbox" class="toggle" ${task.completed ? "checked" : ""}>
      <span class="title">${task.title}</span>
    </div>
    <div class="todo-actions">
      <button class="edit-btn">Modifier</button>
      <button class="delete-btn">Supprimer</button>
    </div>
  `;
  return li;
}

async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, options);
  } catch (error) {
    throw new Error("Impossible de contacter le serveur. Verifie que le backend est lance (npm start). ");
  }
  if (!res.ok) {
    let errorMessage = "Erreur";
    try {
      const data = await res.json();
      errorMessage = data.message || errorMessage;
    } catch (e) {
      errorMessage = "Erreur reseau";
    }
    throw new Error(errorMessage);
  }
  return res.status === 204 ? null : res.json();
}

async function loadTasks() {
  try {
    showMessage();
    const tasks = await request(API_URL);
    list.innerHTML = "";
    showCounter(tasks);

    if (tasks.length === 0) {
      list.innerHTML = '<li class="todo-empty">Aucune tache</li>';
      return;
    }

    tasks.forEach((task) => {
      list.appendChild(createTaskElement(task));
    });
  } catch (error) {
    showMessage(error.message);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return showMessage("Titre obligatoire");

  try {
    await request(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });
    titleInput.value = "";
    await loadTasks();
  } catch (error) {
    showMessage(error.message);
  }
});

list.addEventListener("click", async (event) => {
  const item = event.target.closest(".todo-item");
  if (!item) return;
  const id = Number(item.dataset.id);

  try {
    if (event.target.classList.contains("delete-btn")) {
      await request(`${API_URL}/${id}`, { method: "DELETE" });
      return loadTasks();
    }

    if (event.target.classList.contains("edit-btn")) {
      const currentTitle = item.querySelector(".title").textContent;
      const newTitle = prompt("Nouveau titre", currentTitle);
      if (newTitle === null) return;

      await request(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle })
      });
      return loadTasks();
    }
  } catch (error) {
    showMessage(error.message);
  }
});

list.addEventListener("change", async (event) => {
  if (!event.target.classList.contains("toggle")) return;

  const item = event.target.closest(".todo-item");
  const id = Number(item.dataset.id);

  try {
    await request(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: event.target.checked })
    });
    await loadTasks();
  } catch (error) {
    showMessage(error.message);
  }
});

loadTasks();
