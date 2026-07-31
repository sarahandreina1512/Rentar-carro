/* =========================================================
   QUEJAS Y RECLAMOS — Crear Queja (9.1) y Dar Seguimiento (9.2)
   ========================================================= */

const COMPLAINT_TYPES = ["Facturación", "Vehículo", "Servicio", "Otro"];

function render_complaintsNew() {
  return `
  ${pageHeader("Crear Queja/Reclamo")}
  <div class="screen-pad">
    <div class="field">
      <label for="cq-type">Tipo de queja/reclamo</label>
      <select class="input" id="cq-type">
        <option value="">Selecciona un tipo</option>
        ${COMPLAINT_TYPES.map(t => `<option value="${t}">${t}</option>`).join("")}
      </select>
    </div>
    <div class="field" style="margin-top:14px;">
      <label for="cq-desc">Descripción del problema</label>
      <textarea class="input" id="cq-desc" placeholder="Describe con detalle lo sucedido..."></textarea>
    </div>

    <div class="section-title">Evidencia (opcional)</div>
    <div id="cq-attachment">
      <button class="upload-box w-full" data-action="attachEvidence">
        <i class="fa-solid fa-paperclip"></i>
        <span class="text-body" style="font-weight:600;">Adjuntar fotos o documentos</span>
        <div class="text-caption">JPG, PNG o PDF · máximo 5MB</div>
      </button>
    </div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="submitComplaint">Enviar</button>
  </div>`;
}
Router.register("complaints-new", { render: render_complaintsNew });

Actions.attachEvidence = (btn) => {
  // Simula selección de archivo — valida formato/tamaño de forma aleatoria para mostrar ambos caminos
  const valid = Math.random() > 0.15;
  if (!valid) {
    showToast("Archivo no válido. Formato permitido: JPG, PNG, PDF. Máximo 5MB", "error");
    return;
  }
  document.getElementById("cq-attachment").innerHTML = `
    <div class="card row-between">
      <div class="row"><i class="fa-solid fa-file-circle-check" style="color:var(--color-success);"></i><span class="text-body">evidencia_01.jpg adjuntado</span></div>
      <button class="btn btn-tertiary btn-sm" style="width:auto;" data-action="attachEvidence">Cambiar</button>
    </div>`;
  showToast("Archivo adjuntado", "success", 1200);
};

Actions.submitComplaint = (btn) => {
  const type = document.getElementById("cq-type").value;
  const desc = document.getElementById("cq-desc").value.trim();
  if (!type || !desc) {
    showToast("Error: Tipo y descripción son obligatorios", "error");
    document.getElementById("cq-type").classList.toggle("error", !type);
    document.getElementById("cq-desc").classList.toggle("error", !desc);
    return;
  }
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;
  simulate(() => {
    const newCase = { id: uid("Q"), tipo: type, desc, fecha: new Date().toLocaleDateString("es-VE"), estado: "Abierto", respuestas: [] };
    COMPLAINTS.unshift(newCase);
    AppState.lastComplaintId = newCase.id;
    Router.navigate("complaint-submitted");
  }, 1100);
};

function render_complaintSubmitted() {
  return `
  <div class="screen-pad-noNav" style="padding-top:60px;">
    <div class="success-check"><span class="material-symbols-outlined">check_circle</span></div>
    <h2 class="text-h2 text-center" style="margin-top:16px;">Queja/reclamo enviado exitosamente</h2>
    <p class="text-secondary text-center">Número de caso: <b>${AppState.lastComplaintId}</b></p>
    <button class="btn btn-primary" style="margin-top:16px;" data-action="goRoute" data-route="complaints-list">Ver seguimiento</button>
    <button class="btn btn-tertiary" data-action="goRoute" data-route="home">Volver al inicio</button>
  </div>`;
}
Router.register("complaint-submitted", { render: render_complaintSubmitted, hideNav: true });

/* ---------- 9.2 Dar Seguimiento ---------- */

function render_complaintsList() {
  if (COMPLAINTS.length === 0) {
    return `${pageHeader("Mis Casos")}<div class="screen-pad">${emptyState("forum", "No tienes casos abiertos", "Crea una queja o reclamo si tienes algún inconveniente.", "Crear queja", `data-action="goRoute" data-route="complaints-new"`)}</div>`;
  }
  return `
  ${pageHeader("Mis Casos")}
  <div class="screen-pad">
    <div class="stack">
      ${COMPLAINTS.map(q => `
        <button class="list-item w-full" style="border:none;text-align:left;" data-action="openComplaint" data-id="${q.id}">
          <div class="icon-circle"><i class="fa-solid fa-comment-dots"></i></div>
          <div class="content">
            <div class="title-row"><span class="title">${q.id} · ${q.tipo}</span><span class="badge ${q.estado === "Cerrado" ? "badge-neutral" : "badge-warning"}">${q.estado}</span></div>
            <div class="text-caption">${q.fecha}</div>
          </div>
        </button>
      `).join("")}
    </div>
    <button class="btn btn-secondary" style="margin-top:20px;" data-action="goRoute" data-route="complaints-new">+ Crear nueva queja</button>
  </div>`;
}
Router.register("complaints-list", { render: render_complaintsList });

function render_complaintDetail(id) {
  const q = COMPLAINTS.find(c => c.id === id);
  if (!q) return emptyState("forum", "Caso no encontrado", "", null, "");
  const closed = q.estado === "Cerrado";
  return `
  ${pageHeader("Detalle del Caso", { action: "backToComplaints" })}
  <div class="screen-pad">
    <div class="card">
      <div class="row-between"><span class="text-h3" style="font-size:16px;">${q.id}</span><span class="badge ${closed ? "badge-neutral" : "badge-warning"}">${q.estado}</span></div>
      <div class="text-secondary" style="margin-top:4px;">${q.tipo} · ${q.fecha}</div>
      <p class="text-body" style="margin-top:12px;">${escapeHtml(q.desc)}</p>
    </div>

    ${q.respuestas.length > 0 ? `
      <div class="section-title">Respuestas del equipo</div>
      <div class="stack">
        ${q.respuestas.map(r => `<div class="card"><p class="text-body" style="margin:0;">${escapeHtml(r)}</p></div>`).join("")}
      </div>
    ` : ""}

    ${closed
      ? `<button class="btn btn-secondary" style="margin-top:20px;" data-action="backToComplaints">Volver al listado</button>`
      : `
      <div class="row" style="gap:10px;margin-top:20px;">
        <button class="btn btn-secondary" data-action="backToComplaints">Volver al listado</button>
        <button class="btn btn-primary" data-action="askCloseComplaint" data-id="${q.id}">Cerrar caso</button>
      </div>`}
  </div>`;
}
Router.register("complaint-detail", { render: (p) => render_complaintDetail(p) });

Actions.openComplaint = (el) => Router.navigate("complaint-detail", { params: el.dataset.id });
Actions.backToComplaints = () => Router.navigate("complaints-list", { replace: true });

Actions.askCloseComplaint = (el) => {
  const id = el.dataset.id;
  const screen = document.getElementById("screen");
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.innerHTML = `
    <div class="modal-box">
      <div class="icon-wrap"><span class="material-symbols-outlined">forum</span></div>
      <h3 class="text-h3">¿Estás seguro de cerrar el caso?</h3>
      <p class="text-secondary">Una vez cerrado no podrás agregar más información.</p>
      <div class="row" style="gap:10px;margin-top:18px;">
        <button class="btn btn-secondary" id="cq-cancel">Cancelar</button>
        <button class="btn btn-primary" id="cq-confirm">Confirmar</button>
      </div>
    </div>`;
  screen.appendChild(modal);
  modal.querySelector("#cq-cancel").addEventListener("click", () => modal.remove());
  modal.querySelector("#cq-confirm").addEventListener("click", () => {
    modal.remove();
    AppState.closingComplaintId = id;
    Router.navigate("complaint-rate");
  });
};

function render_complaintRate() {
  return `
  ${pageHeader("Calificar Atención")}
  <div class="screen-pad">
    <div class="card text-center">
      <p class="text-body" style="font-weight:600;">¿Cómo calificarías la atención recibida en tu caso?</p>
      <div class="star-rating" id="complaint-star-rating" style="margin-top:12px;">
        ${[1,2,3,4,5].map(n => `<button data-action="rateComplaintStar" data-value="${n}"><i class="fa-solid fa-star"></i></button>`).join("")}
      </div>
      <textarea class="input" id="complaint-comment" placeholder="Comentario (opcional)" style="margin-top:16px;"></textarea>
    </div>
    <button class="btn btn-primary" style="margin-top:20px;" data-action="finalizeCloseComplaint">Cerrar Caso</button>
  </div>`;
}
Router.register("complaint-rate", { render: render_complaintRate });

let complaintRating = 0;
Actions.rateComplaintStar = (el) => {
  complaintRating = parseInt(el.dataset.value, 10);
  document.querySelectorAll("#complaint-star-rating button").forEach((b, i) => b.classList.toggle("filled", i < complaintRating));
};

Actions.finalizeCloseComplaint = () => {
  if (complaintRating === 0) { showToast("Selecciona una calificación", "warning"); return; }
  const q = COMPLAINTS.find(c => c.id === AppState.closingComplaintId);
  if (q) {
    q.estado = "Cerrado";
    q.respuestas.push("Gracias por tu reporte. Hemos revisado tu caso y aplicado las medidas correspondientes.");
  }
  showToast("Caso cerrado exitosamente", "success");
  complaintRating = 0;
  Router.navigate("complaints-list", { replace: true });
};
