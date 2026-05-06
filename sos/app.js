// Données mock pour les incidents
let incidents = [
  {
    id: 123,
    title: "Email suspect reçu par un employé",
    type: "Email suspect",
    severity: "Élevé",
    status: "Nouveau",
    assignee: "",
    reporter: "employe1@univ.fr",
    createdAt: "2024-04-12",
    description:
      "L’employé a reçu un email lui demandant ses identifiants de messagerie.",
    attachments: ["capture-email.png"],
    notes: [
      {
        author: "Analyste 1",
        date: "2024-04-12 10:15",
        text: "Analyse en cours, possible phishing."
      }
    ]
  },
  {
    id: 124,
    title: "Tentative de connexion suspecte",
    type: "Intrusion",
    severity: "Critique",
    status: "En cours",
    assignee: "Analyste 2",
    reporter: "siem@univ.fr",
    createdAt: "2024-04-11",
    description: "Plusieurs tentatives de connexion échouées depuis une IP externe.",
    attachments: [],
    notes: []
  },
  {
    id: 125,
    title: "Fichier suspect téléchargé",
    type: "Malware",
    severity: "Moyen",
    status: "À faire",
    assignee: "",
    reporter: "employe2@univ.fr",
    createdAt: "2024-04-10",
    description: "Un fichier .exe a été téléchargé depuis un site non approuvé.",
    attachments: ["fichier.exe"],
    notes: []
  }
];

let currentIncidentId = null;

// Helpers
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function showApp() {
  $("#login-screen").classList.add("hidden");
  $("#app").classList.remove("hidden");
}

function showLogin() {
  $("#app").classList.add("hidden");
  $("#login-screen").classList.remove("hidden");
}

function setActiveView(viewId) {
  $$(".view").forEach((v) => v.classList.remove("active"));
  $(`#view-${viewId}`).classList.add("active");

  $$(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });
}

function renderIncidentsTable() {
  const tbody = $("#table-incidents tbody");
  tbody.innerHTML = "";

  const search = $("#search-incidents").value.toLowerCase();
  const statusFilter = $(".filter-status.active").dataset.status;
  const severityFilter = $(".filter-severity.active").dataset.severity;

  incidents.forEach((inc) => {
    if (
      statusFilter !== "all" &&
      inc.status.toLowerCase() !== statusFilter.toLowerCase()
    )
      return;
    if (
      severityFilter !== "all" &&
      inc.severity.toLowerCase() !== severityFilter.toLowerCase()
    )
      return;

    const text =
      `${inc.id} ${inc.title} ${inc.type} ${inc.reporter}`.toLowerCase();
    if (search && !text.includes(search)) return;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${inc.id}</td>
      <td>${inc.title}</td>
      <td>${inc.type}</td>
      <td><span class="badge severity">${inc.severity}</span></td>
      <td><span class="badge status">${inc.status}</span></td>
      <td>${inc.assignee || "-"}</td>
      <td>${inc.createdAt}</td>
    `;
    tr.addEventListener("click", () => openIncidentDetail(inc.id));
    tbody.appendChild(tr);
  });
}

function renderDashboard() {
  const actifs = incidents.filter((i) => i.status !== "Résolu").length;
  const critiques = incidents.filter((i) => i.severity === "Critique").length;

  $("#kpi-actifs").textContent = actifs;
  $("#kpi-critiques").textContent = critiques;
  $("#kpi-temps").textContent = "2h 15m"; // mock

  const tbody = $("#table-critical tbody");
  tbody.innerHTML = "";
  incidents
    .filter((i) => i.severity === "Critique")
    .forEach((inc) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${inc.id}</td>
        <td>${inc.type}</td>
        <td><span class="badge severity">${inc.severity}</span></td>
        <td><span class="badge status">${inc.status}</span></td>
        <td>${inc.assignee || "-"}</td>
      `;
      tr.addEventListener("click", () => {
        setActiveView("incident-detail");
        openIncidentDetail(inc.id);
      });
      tbody.appendChild(tr);
    });
}

function openIncidentDetail(id) {
  const inc = incidents.find((i) => i.id === id);
  if (!inc) return;
  currentIncidentId = id;

  setActiveView("incident-detail");

  $("#detail-title").textContent = `Incident #${inc.id} – ${inc.title}`;
  $("#detail-type").textContent = inc.type;
  $("#detail-reporter").textContent = inc.reporter;
  $("#detail-created").textContent = inc.createdAt;
  $("#detail-description").textContent = inc.description;
  $("#detail-status").value = inc.status;
  $("#detail-assignee").value = inc.assignee || "";

  const badge = $("#detail-severity-badge");
  badge.textContent = inc.severity;
  badge.className = "badge severity";

  const attachments = $("#detail-attachments");
  attachments.innerHTML = "";
  if (inc.attachments.length === 0) {
    attachments.innerHTML = "<li>Aucune pièce jointe</li>";
  } else {
    inc.attachments.forEach((a) => {
      const li = document.createElement("li");
      li.textContent = a;
      attachments.appendChild(li);
    });
  }

  const notesContainer = $("#detail-notes");
  notesContainer.innerHTML = "";
  inc.notes.forEach((n) => {
    const div = document.createElement("div");
    div.className = "note";
    div.innerHTML = `
      <div class="note-meta">${n.author} – ${n.date}</div>
      <div>${n.text}</div>
    `;
    notesContainer.appendChild(div);
  });
}

function showToast() {
  const toast = $("#report-toast");
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3000);
}

// EVENTS

document.addEventListener("DOMContentLoaded", () => {
  // Login
  $("#login-btn").addEventListener("click", (e) => {
    e.preventDefault();
    showApp();
    setActiveView("dashboard");
    renderDashboard();
    renderIncidentsTable();
  });

  $("#fake-admin-btn").addEventListener("click", (e) => {
    e.preventDefault();
    showApp();
    setActiveView("dashboard");
    renderDashboard();
    renderIncidentsTable();
  });

  $("#logout-btn").addEventListener("click", () => {
    showLogin();
  });

  // Navigation
  $$(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      setActiveView(view);
      if (view === "dashboard") renderDashboard();
      if (view === "incidents") renderIncidentsTable();
    });
  });

  // Filtres incidents
  $$(".filter-status").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".filter-status").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderIncidentsTable();
    });
  });

  $$(".filter-severity").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".filter-severity").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderIncidentsTable();
    });
  });

  $("#search-incidents").addEventListener("input", renderIncidentsTable);

  // Retour liste
  $("#back-to-list").addEventListener("click", () => {
    setActiveView("incidents");
    renderIncidentsTable();
  });

  // Assignation
  $("#assign-btn").addEventListener("click", () => {
    const inc = incidents.find((i) => i.id === currentIncidentId);
    if (!inc) return;
    inc.assignee = $("#detail-assignee").value;
    renderIncidentsTable();
    renderDashboard();
  });

  // Changement statut
  $("#detail-status").addEventListener("change", (e) => {
    const inc = incidents.find((i) => i.id === currentIncidentId);
    if (!inc) return;
    inc.status = e.target.value;
    renderIncidentsTable();
    renderDashboard();
  });

  // Marquer résolu
  $("#mark-resolved-btn").addEventListener("click", () => {
    const inc = incidents.find((i) => i.id === currentIncidentId);
    if (!inc) return;
    inc.status = "Résolu";
    $("#detail-status").value = "Résolu";
    renderIncidentsTable();
    renderDashboard();
  });

  // Ajouter note
  $("#add-note-btn").addEventListener("click", () => {
    const text = $("#detail-new-note").value.trim();
    if (!text) return;
    const inc = incidents.find((i) => i.id === currentIncidentId);
    if (!inc) return;
    inc.notes.push({
      author: "Analyste SOC",
      date: new Date().toLocaleString("fr-FR"),
      text
    });
    $("#detail-new-note").value = "";
    openIncidentDetail(currentIncidentId);
  });

  // Formulaire signalement
  $("#report-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("#report-title").value.trim();
    const type = $("#report-type").value;
    const description = $("#report-description").value.trim();
    const email = $("#report-email").value.trim();
    const fileInput = $("#report-file");

    const newId =
      incidents.reduce((max, i) => Math.max(max, i.id), 0) + 1;

    const newIncident = {
      id: newId,
      title,
      type,
      severity: "Faible",
      status: "Nouveau",
      assignee: "",
      reporter: email || "employe@univ.fr",
      createdAt: new Date().toISOString().slice(0, 10),
      description,
      attachments: fileInput.files.length
        ? [fileInput.files[0].name]
        : [],
      notes: []
    };

    incidents.unshift(newIncident);
    $("#report-form").reset();
    showToast();
    renderDashboard();
    renderIncidentsTable();
  });
});
