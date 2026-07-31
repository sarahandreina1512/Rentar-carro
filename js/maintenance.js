/* =========================================================
   MANTENIMIENTO — Consultar Calendario (11.1) y Gestionar Servicio (11.2)
   ========================================================= */

function render_maintenanceCalendar() {
  if (MAINTENANCE_SERVICES.length === 0) {
    return `${pageHeader("Mantenimiento")}<div class="screen-pad">${emptyState("event_available", "No hay servicios de mantenimiento programados", "Te avisaremos cuando se programe un nuevo servicio.", null, "")}</div>`;
  }
  return `
  ${pageHeader("Calendario de Mantenimiento")}
  <div class="screen-pad">
    <div class="segmented" style="margin-bottom:16px;">
      <button class="active" data-action="noop">Lista</button>
      <button data-action="noop">Vista mensual</button>
    </div>
    <div class="stack">
      ${MAINTENANCE_SERVICES.map(m => `
        <button class="list-item w-full" style="border:none;text-align:left;" data-action="openMaintenance" data-id="${m.id}">
          <div class="icon-circle"><i class="fa-solid fa-screwdriver-wrench"></i></div>
          <div class="content">
            <div class="title-row"><span class="title">${m.tipo}</span>${m.confirmado ? `<span class="badge badge-success">Confirmado</span>` : `<span class="badge badge-warning">Pendiente</span>`}</div>
            <div class="text-caption">${m.fecha} · ${m.hora} · ${m.taller}</div>
          </div>
        </button>
      `).join("")}
    </div>
  </div>`;
}
Router.register("maintenance", { render: render_maintenanceCalendar });
Actions.noop = () => {};

function render_maintenanceDetail(id) {
  const m = MAINTENANCE_SERVICES.find(x => x.id === id);
  if (!m) return emptyState("event_busy", "Servicio no encontrado", "", null, "");
  return `
  ${pageHeader("Detalle del Servicio", { action: "backToMaintenance" })}
  <div class="screen-pad">
    <div class="card stack">
      <div class="row-between text-body"><span class="text-secondary">Tipo</span><span style="font-weight:700;">${m.tipo}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Fecha</span><span style="font-weight:700;">${m.fecha}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Hora</span><span style="font-weight:700;">${m.hora}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Taller</span><span style="font-weight:700;">${m.taller}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Costo estimado</span><span style="font-weight:700;">${m.costo === 0 ? "Sin costo" : formatUSD(m.costo)}</span></div>
    </div>

    <div class="row" style="gap:10px;margin-top:20px;">
      <button class="btn btn-secondary" data-action="confirmAvailability" data-id="${m.id}">Confirmar disponibilidad</button>
      <button class="btn btn-secondary" data-action="goRoute" data-route="maintenance-history">Ver historial</button>
    </div>
  </div>`;
}
Router.register("maintenance-detail", { render: (p) => render_maintenanceDetail(p) });

Actions.openMaintenance = (el) => Router.navigate("maintenance-detail", { params: el.dataset.id });
Actions.backToMaintenance = () => Router.navigate("maintenance", { replace: true });

Actions.confirmAvailability = (el) => {
  const id = el.dataset.id;
  const screen = document.getElementById("screen");
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.innerHTML = `
    <div class="modal-box">
      <div class="icon-wrap"><span class="material-symbols-outlined">event</span></div>
      <h3 class="text-h3">¿Estás disponible para el servicio en la fecha y hora indicadas?</h3>
      <div class="row" style="gap:10px;margin-top:18px;">
        <button class="btn btn-secondary" id="avail-no">No</button>
        <button class="btn btn-primary" id="avail-yes">Sí, confirmar</button>
      </div>
    </div>`;
  screen.appendChild(modal);
  const m = MAINTENANCE_SERVICES.find(x => x.id === id);
  modal.querySelector("#avail-no").addEventListener("click", () => {
    modal.remove();
    openReschedule(m);
  });
  modal.querySelector("#avail-yes").addEventListener("click", () => {
    modal.remove();
    m.confirmado = true;
    showToast("Disponibilidad confirmada. Recibirás un recordatorio 24 horas antes", "success");
    Router.navigate("maintenance-detail", { replace: true, params: m.id });
  });
};

function openReschedule(m) {
  const screen = document.getElementById("screen");
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.innerHTML = `
    <div class="modal-box" style="text-align:left;">
      <h3 class="text-h3 text-center">Selecciona una nueva fecha y hora</h3>
      <div class="field" style="margin-top:14px;"><label>Nueva fecha</label><input class="input" id="resched-date" type="date"></div>
      <div class="field" style="margin-top:10px;"><label>Nueva hora</label><input class="input" id="resched-time" type="time"></div>
      <div class="row" style="gap:10px;margin-top:18px;">
        <button class="btn btn-secondary" id="resched-cancel">Cancelar</button>
        <button class="btn btn-primary" id="resched-save">Reprogramar</button>
      </div>
    </div>`;
  screen.appendChild(modal);
  modal.querySelector("#resched-cancel").addEventListener("click", () => modal.remove());
  modal.querySelector("#resched-save").addEventListener("click", () => {
    const date = document.getElementById("resched-date").value;
    const time = document.getElementById("resched-time").value;
    if (!date || !time) { showToast("Selecciona fecha y hora", "warning"); return; }
    m.fecha = new Date(date).toLocaleDateString("es-VE");
    m.hora = time;
    m.confirmado = true;
    modal.remove();
    showToast("Cita reprogramada exitosamente", "success");
    Router.navigate("maintenance-detail", { replace: true, params: m.id });
  });
}

function render_maintenanceHistory() {
  return `
  ${pageHeader("Historial de Mantenimientos", { action: "backToMaintenance" })}
  <div class="screen-pad">
    ${MAINTENANCE_HISTORY.length === 0
      ? emptyState("history", "No hay registros de mantenimiento previos", "Aún no se han registrado servicios anteriores.", null, "")
      : `
      <div class="stack">
        ${MAINTENANCE_HISTORY.map(h => `
          <div class="list-item">
            <div class="icon-circle"><i class="fa-solid fa-clock-rotate-left"></i></div>
            <div class="content">
              <div class="title-row"><span class="title">${h.tipo}</span><span class="amount">${h.costo === 0 ? "—" : formatUSD(h.costo)}</span></div>
              <div class="text-caption">${h.fecha} · ${h.taller}</div>
            </div>
          </div>
        `).join("")}
      </div>`}
    <button class="btn btn-secondary" style="margin-top:20px;" data-action="backToMaintenance">Volver al calendario</button>
  </div>`;
}
Router.register("maintenance-history", { render: render_maintenanceHistory });
