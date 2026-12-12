const express = require("express");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const port = process.env.PORT || 3005;
const allowedStatuses = new Set(["Planned", "In progress", "Completed"]);
const allowedCategories = new Set(["Design", "Development", "Research", "Marketing"]);

let ideas = [
  {
    id: randomUUID(),
    title: "Refresh the client onboarding",
    category: "Design",
    status: "In progress",
    description: "Make the first steps feel clearer, warmer, and easier to complete.",
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "Build a project insights API",
    category: "Development",
    status: "Planned",
    description: "Create a simple endpoint for sharing project progress with the team.",
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "Explore a new feedback format",
    category: "Research",
    status: "Completed",
    description: "Compare lightweight ways to collect useful feedback after launch.",
    updatedAt: new Date().toISOString(),
  },
];

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/healthz", (req, res) => {
  res.json({ status: "ok" });
});

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateIdea(body) {
  const source = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const idea = {
    title: cleanString(source.title),
    category: cleanString(source.category),
    status: cleanString(source.status),
    description: cleanString(source.description),
  };
  const errors = {};

  if (idea.title.length < 3 || idea.title.length > 80) {
    errors.title = "Title must be between 3 and 80 characters.";
  }
  if (!allowedCategories.has(idea.category)) {
    errors.category = "Choose one of the listed categories.";
  }
  if (!allowedStatuses.has(idea.status)) {
    errors.status = "Choose one of the listed statuses.";
  }
  if (idea.description.length > 500) {
    errors.description = "Description must be 500 characters or fewer.";
  }

  return { idea, errors };
}

function findIdea(id) {
  return ideas.find((idea) => idea.id === id);
}

app.get("/api/ideas", (req, res) => {
  res.json({ data: ideas });
});

app.get("/api/ideas/:id", (req, res) => {
  const idea = findIdea(req.params.id);
  if (!idea) {
    return res.status(404).json({ error: "Idea not found." });
  }
  return res.json({ data: idea });
});

app.post("/api/ideas", (req, res) => {
  const { idea, errors } = validateIdea(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: "Please correct the highlighted fields.", details: errors });
  }

  const created = { id: randomUUID(), ...idea, updatedAt: new Date().toISOString() };
  ideas = [created, ...ideas];
  return res.status(201).json({ data: created });
});

app.put("/api/ideas/:id", (req, res) => {
  const index = ideas.findIndex((idea) => idea.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Idea not found." });
  }

  const { idea, errors } = validateIdea(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: "Please correct the highlighted fields.", details: errors });
  }

  const updated = { id: req.params.id, ...idea, updatedAt: new Date().toISOString() };
  ideas[index] = updated;
  return res.json({ data: updated });
});

app.delete("/api/ideas/:id", (req, res) => {
  const index = ideas.findIndex((idea) => idea.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Idea not found." });
  }

  ideas = ideas.filter((idea) => idea.id !== req.params.id);
  return res.status(204).end();
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  return next(error);
});

app.listen(port, () => {
  console.log(`Task 5 API demo is running at http://localhost:${port}`);
});
