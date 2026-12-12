const API_URL = "/api/ideas";
const ideaList = document.querySelector("#idea-list");
const pageMessage = document.querySelector("#page-message");
const apiIndicator = document.querySelector(".api-indicator");
const ideaForm = document.querySelector("#idea-form");
const modalElement = document.querySelector("#idea-modal");
const ideaModal = new bootstrap.Modal(modalElement);
let ideas = [];
let currentFilter = "All";
let saving = false;

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function setConnectionStatus(state, message) {
  apiIndicator.dataset.state = state;
  document.querySelector("#api-status").textContent = message;
}

async function requestApi(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
    });
  } catch {
    setConnectionStatus("error", "API unavailable");
    throw new Error("Could not reach the API. Check that the server is running and try again.");
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    setConnectionStatus("error", "Wrong page address");
    throw new Error("The API returned a web page instead of JSON. Open the dashboard at http://localhost:3005 while the Task 5 server is running.");
  }
  const payload = await response.json();
  if (!response.ok) {
    const error = new Error(payload.error || `The API returned an error (${response.status}).`);
    error.details = payload.details || {};
    error.status = response.status;
    throw error;
  }
  setConnectionStatus("connected", "API connected");
  return payload.data;
}

function formatUpdatedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Updated recently";
  return `Updated ${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date)}`;
}

function updateStats() {
  document.querySelector("#stat-total").textContent = String(ideas.length);
  document.querySelector("#stat-progress").textContent = String(ideas.filter((idea) => idea.status === "In progress").length);
  document.querySelector("#stat-completed").textContent = String(ideas.filter((idea) => idea.status === "Completed").length);
  document.querySelector("#sidebar-idea-count").textContent = String(ideas.length).padStart(2, "0");
}

function renderIdeas() {
  const visibleIdeas = currentFilter === "All" ? ideas : ideas.filter((idea) => idea.status === currentFilter);
  document.querySelector("#result-count").textContent = `${visibleIdeas.length} ${visibleIdeas.length === 1 ? "idea" : "ideas"}`;
  updateStats();

  if (visibleIdeas.length === 0) {
    ideaList.innerHTML = `<div class="col-12"><div class="empty-state">No ideas in this view yet. Add one to get things moving.</div></div>`;
    return;
  }

  ideaList.innerHTML = visibleIdeas.map((idea) => `
    <div class="col-12 col-md-6 col-lg-4">
      <article class="idea-card">
        <div class="idea-card-top">
          <span class="category-tag">${escapeText(idea.category)}</span>
          <span class="status-pill" data-status="${escapeText(idea.status)}">${escapeText(idea.status)}</span>
        </div>
        <h3>${escapeText(idea.title)}</h3>
        <p>${escapeText(idea.description || "No description added yet.")}</p>
        <div class="idea-meta">${escapeText(formatUpdatedAt(idea.updatedAt))}</div>
        <div class="idea-actions">
          <button class="btn btn-outline-primary" type="button" data-edit="${escapeText(idea.id)}"><i class="bi bi-pencil-square me-1" aria-hidden="true"></i>Edit</button>
          <button class="btn btn-outline-danger" type="button" data-delete="${escapeText(idea.id)}"><i class="bi bi-trash3 me-1" aria-hidden="true"></i>Delete</button>
        </div>
      </article>
    </div>`).join("");
}

async function loadIdeas() {
  ideaList.setAttribute("aria-busy", "true");
  pageMessage.textContent = "";
  if (window.location.protocol === "file:") {
    setConnectionStatus("error", "Server required");
    pageMessage.textContent = "This dashboard was opened directly from a file, so browser API requests cannot reach the server.";
    ideaList.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <strong>Start the Task 5 server to load ideas.</strong>
          <p class="mb-2 mt-2">In a terminal, open the <code>task 5</code> folder and run:</p>
          <code>npm install</code><br><code>npm start</code>
          <p class="mb-0 mt-2">Then visit <a href="http://localhost:3005">http://localhost:3005</a>.</p>
        </div>
      </div>`;
    ideaList.setAttribute("aria-busy", "false");
    return;
  }
  try {
    ideas = await requestApi(API_URL);
    renderIdeas();
  } catch (error) {
    pageMessage.textContent = error.message;
    ideaList.innerHTML = `<div class="col-12"><div class="empty-state">The ideas could not be loaded. Confirm the Task 5 server is running at <a href="http://localhost:3005">http://localhost:3005</a>, then try again.</div><div class="text-center mt-3"><button class="btn btn-outline-primary btn-sm" type="button" id="retry-load">Retry</button></div></div>`;
    updateStats();
    document.querySelector("#result-count").textContent = "";
    document.querySelector("#retry-load").addEventListener("click", loadIdeas);
  } finally {
    ideaList.setAttribute("aria-busy", "false");
  }
}

function clearValidation() {
  ideaForm.classList.remove("was-validated");
  ideaForm.querySelectorAll(".is-invalid").forEach((input) => input.classList.remove("is-invalid"));
  document.querySelector("#modal-error").textContent = "";
}

function openCreateModal() {
  ideaForm.reset();
  document.querySelector("#idea-id").value = "";
  document.querySelector("#idea-status").value = "Planned";
  document.querySelector("#modal-title").textContent = "Add an idea";
  document.querySelector("#save-idea").textContent = "Save idea";
  document.querySelector("#description-count").textContent = "0 / 500";
  clearValidation();
  ideaModal.show();
  modalElement.addEventListener("shown.bs.modal", () => document.querySelector("#idea-title").focus(), { once: true });
}

function openEditModal(idea) {
  document.querySelector("#idea-id").value = idea.id;
  document.querySelector("#idea-title").value = idea.title;
  document.querySelector("#idea-category").value = idea.category;
  document.querySelector("#idea-status").value = idea.status;
  document.querySelector("#idea-description").value = idea.description;
  document.querySelector("#description-count").textContent = `${idea.description.length} / 500`;
  document.querySelector("#modal-title").textContent = "Edit idea";
  document.querySelector("#save-idea").textContent = "Save changes";
  clearValidation();
  ideaModal.show();
  modalElement.addEventListener("shown.bs.modal", () => document.querySelector("#idea-title").focus(), { once: true });
}

function validateForm() {
  ideaForm.classList.add("was-validated");
  const title = document.querySelector("#idea-title");
  const description = document.querySelector("#idea-description");
  const titleValue = title.value.trim();
  title.setCustomValidity(titleValue.length < 3 || titleValue.length > 80 ? "invalid" : "");
  description.setCustomValidity(description.value.length > 500 ? "invalid" : "");

  const valid = ideaForm.checkValidity();
  ideaForm.querySelectorAll("input, select, textarea").forEach((input) => {
    if (!input.checkValidity()) input.classList.add("is-invalid");
    else input.classList.remove("is-invalid");
  });
  title.setCustomValidity("");
  description.setCustomValidity("");
  return valid;
}

ideaForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (saving || !validateForm()) return;

  const id = document.querySelector("#idea-id").value;
  const idea = {
    title: document.querySelector("#idea-title").value.trim(),
    category: document.querySelector("#idea-category").value,
    status: document.querySelector("#idea-status").value,
    description: document.querySelector("#idea-description").value.trim(),
  };
  const saveButton = document.querySelector("#save-idea");
  saving = true;
  saveButton.disabled = true;
  saveButton.textContent = id ? "Saving…" : "Creating…";
  document.querySelector("#modal-error").textContent = "";

  try {
    const savedIdea = await requestApi(id ? `${API_URL}/${encodeURIComponent(id)}` : API_URL, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(idea),
    });
    if (id) ideas = ideas.map((item) => item.id === id ? savedIdea : item);
    else ideas = [savedIdea, ...ideas];
    renderIdeas();
    ideaModal.hide();
    pageMessage.textContent = id ? "Idea updated successfully." : "Idea created successfully.";
  } catch (error) {
    document.querySelector("#modal-error").textContent = error.message;
    Object.entries(error.details || {}).forEach(([field]) => {
      const input = document.querySelector(`#idea-${field}`);
      if (input) input.classList.add("is-invalid");
    });
  } finally {
    saving = false;
    saveButton.disabled = false;
    saveButton.textContent = id ? "Save changes" : "Save idea";
  }
});

document.querySelector("#add-idea").addEventListener("click", openCreateModal);
document.querySelector("#status-filter").addEventListener("change", (event) => {
  currentFilter = event.target.value;
  renderIdeas();
});
document.querySelector("#idea-description").addEventListener("input", (event) => {
  document.querySelector("#description-count").textContent = `${event.target.value.length} / 500`;
});
ideaList.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");

  if (editButton) {
    const idea = ideas.find((item) => item.id === editButton.dataset.edit);
    if (idea) openEditModal(idea);
  }

  if (deleteButton) {
    const idea = ideas.find((item) => item.id === deleteButton.dataset.delete);
    if (!idea || !window.confirm(`Delete “${idea.title}”? This cannot be undone.`)) return;
    deleteButton.disabled = true;
    pageMessage.textContent = "";
    try {
      await requestApi(`${API_URL}/${encodeURIComponent(idea.id)}`, { method: "DELETE" });
      ideas = ideas.filter((item) => item.id !== idea.id);
      renderIdeas();
      pageMessage.textContent = "Idea deleted.";
    } catch (error) {
      pageMessage.textContent = error.message;
      deleteButton.disabled = false;
    }
  }
});

modalElement.addEventListener("hidden.bs.modal", clearValidation);
loadIdeas();
