const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const port = 3000;
const tasksFile = path.join(__dirname, "data", "tasks.json");

app.use(cors());
app.use(express.json());

async function readTasks() {
  const data = await fs.readFile(tasksFile, "utf-8");
  return JSON.parse(data || "[]");
}

async function writeTasks(tasks) {
  await fs.writeFile(tasksFile, JSON.stringify(tasks, null, 2));
}

function getNextId(tasks) {
  if (tasks.length === 0) return 1;
  return Math.max(...tasks.map((task) => task.id)) + 1;
}

app.get("/", (req, res) => {
  res.json({ message: "Todo API is running" });
});

app.get("/api/todos", async (req, res) => {
  try {
    const tasks = await readTasks();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.get("/api/todos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: "ID invalide" });

    const tasks = await readTasks();
    const task = tasks.find((t) => t.id === id);

    if (!task) return res.status(404).json({ message: "Tache introuvable" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.post("/api/todos", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Titre obligatoire" });
    }

    const tasks = await readTasks();
    const newTask = {
      id: getNextId(tasks),
      title: title.trim(),
      completed: false
    };

    tasks.push(newTask);
    await writeTasks(tasks);
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.put("/api/todos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: "ID invalide" });

    const { title, completed } = req.body;
    const tasks = await readTasks();
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) return res.status(404).json({ message: "Tache introuvable" });

    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ message: "Titre invalide" });
      tasks[index].title = title.trim();
    }

    if (completed !== undefined) {
      tasks[index].completed = Boolean(completed);
    }

    await writeTasks(tasks);
    res.json(tasks[index]);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.delete("/api/todos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: "ID invalide" });

    const tasks = await readTasks();
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) return res.status(404).json({ message: "Tache introuvable" });

    tasks.splice(index, 1);
    await writeTasks(tasks);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.use((req, res) => {
  res.status(404).json({ message: "Route introuvable" });
});

app.listen(port, () => {
  console.log(`Serveur demarre sur http://localhost:${port}`);
});
