/* =========================================================
   ASISTENCIA EN CARRETERA — Reportar Incidencia (5.1) y Dar Seguimiento (5.2)
   ========================================================= */

const INCIDENT_CATEGORIES = [
  { id: "bateria", label: "Batería agotada", icon: "battery_alert" },
  { id: "pinchazo", label: "Pinchazo / neumático", icon: "tire_repair" },
  { id: "accidente", label: "Accidente de tránsito", icon: "car_crash" },
  { id: "llaves", label: "Vehículo bloqueado", icon: "lock" },
  { id: "otro", label: "Otro problema", icon: "help" },
];

function render_assistanceReport() {
  if (!hasActiveRental()) {
    return `${pageHeader("Reportar Incidencia")}<div class="screen-pad">${emptyState("directions_car", "No tienes alquileres activos", "Necesitas un alquiler activo para reportar una incidencia.", "Ver mis alquileres", `data-action="goRoute" data-route="rentals"`)}</div>`;
  }
  return `
  ${pageHeader("Reportar Incidencia")}
  <div class="screen-pad">
    <p class="text-secondary">Selecciona el tipo de problema que presenta tu vehículo.</p>
    <div class="stack" id="incident-categories">
      ${INCIDENT_CATEGORIES.map(c => `
        <button class="card row-between w-full" style="text-align:left;border:${AppState.incidentCategory === c.id ? "2px solid var(--color-secondary)" : "1px solid rgba(1,25,54,0.03)"};" data-action="selectIncident" data-id="${c.id}">
          <div class="row"><span class="material-symbols-outlined" style="color:var(--color-accent);">${c.icon}</span><span class="text-body" style="font-weight:600;">${c.label}</span></div>
          ${AppState.incidentCategory === c.id ? `<i class="fa-solid fa-circle-check" style="color:var(--color-success);"></i>` : ""}
        </button>
      `).join("")}
    </div>

    <div class="section-title">Ubicación</div>
    <div id="location-share-box">
      ${AppState.incidentLocationShared ? `
        <div class="card">
          <div class="map-box"><div class="map-pin" style="left:50%;top:60%;"><i class="fa-solid fa-location-dot"></i></div></div>
          <div class="row" style="margin-top:10px;"><i class="fa-solid fa-circle-check" style="color:var(--color-success);"></i><span class="text-body">Ubicación confirmada: Av. Francisco de Miranda, Caracas</span></div>
        </div>
      ` : `<button class="btn btn-secondary" data-action="shareLocation">Compartir Ubicación</button>`}
    </div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="submitIncident">Enviar Solicitud</button>
  </div>`;
}

Router.register("assistance-report", { render: render_assistanceReport });

Actions.selectIncident = (el) => {
  AppState.incidentCategory = el.dataset.id;
  Router.navigate("assistance-report", { replace: true });
};

Actions.shareLocation = (btn) => {
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> Obteniendo ubicación…`;
  simulate(() => {
    AppState.incidentLocationShared = true;
    Router.navigate("assistance-report", { replace: true });
  }, 900);
};

Actions.submitIncident = (btn) => {
  if (!AppState.incidentCategory) { showToast("Selecciona una categoría del problema", "warning"); return; }
  if (!AppState.incidentLocationShared) { showToast("Comparte tu ubicación para continuar", "warning"); return; }

  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;
  simulate(() => {
    ASSISTANCE_CASE = {
      numero: uid("AST-"),
      categoria: INCIDENT_CATEGORIES.find(c => c.id === AppState.incidentCategory).label,
      tecnico: "Carlos Mendoza",
      eta: 18,
      resuelto: false,
      progreso: 0,
    };
    AppState.incidentCategory = null;
    AppState.incidentLocationShared = false;
    Router.navigate("assistance-submitted");
  }, 1200);
};

function render_assistanceSubmitted() {
  return `
  <div class="screen-pad-noNav" style="padding-top:60px;">
    <div class="success-check"><span class="material-symbols-outlined">check_circle</span></div>
    <h2 class="text-h2 text-center" style="margin-top:16px;">Tu solicitud ha sido enviada</h2>
    <p class="text-secondary text-center">Un técnico ha sido asignado y se dirige a tu ubicación.</p>
    <button class="btn btn-primary" style="margin-top:20px;" data-action="goRoute" data-route="assistance-tracking">Ver Seguimiento</button>
    <button class="btn btn-tertiary" data-action="goRoute" data-route="home">Volver al inicio</button>
  </div>`;
}
Router.register("assistance-submitted", { render: render_assistanceSubmitted, hideNav: true });

/* ---------- 5.2 Dar Seguimiento ---------- */

function render_assistanceTracking() {
  if (!ASSISTANCE_CASE) {
    return `${pageHeader("Seguimiento")}<div class="screen-pad">${emptyState("support_agent", "No tienes casos activos", "Reporta una incidencia para iniciar el seguimiento.", "Reportar incidencia", `data-action="goRoute" data-route="assistance-report"`)}</div>`;
  }
  const c = ASSISTANCE_CASE;
  return `
  ${pageHeader("Seguimiento de Asistencia")}
  <div class="screen-pad">
    <div class="card">
      <div class="row-between"><span class="text-caption">Caso</span><span class="text-body" style="font-weight:700;">${c.numero}</span></div>
      <div class="map-box" style="margin-top:10px;">
        <div class="map-pulse" style="left:60%;top:55%;"></div>
        <div class="map-pin" style="left:60%;top:55%;"><i class="fa-solid fa-truck-medical"></i></div>
        <div class="map-pin user-pin" style="left:35%;top:30%;"><i class="fa-solid fa-location-dot"></i></div>
      </div>
      <div class="row-between" style="margin-top:12px;">
        <span class="text-secondary">Tiempo estimado de llegada</span>
        <span class="text-body" style="font-weight:700;">${c.eta} min</span>
      </div>
    </div>

    <div class="card row" style="margin-top:16px;">
      <div class="icon-circle"><i class="fa-solid fa-user-gear"></i></div>
      <div class="grow">
        <div class="text-body" style="font-weight:600;">${c.tecnico}</div>
        <div class="text-caption">Técnico asignado · ${c.categoria}</div>
      </div>
      <button class="btn btn-secondary btn-sm" style="width:auto;" data-action="callTechnician"><i class="fa-solid fa-phone"></i></button>
    </div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="technicianArrived">Simular llegada del técnico</button>
  </div>`;
}
Router.register("assistance-tracking", { render: render_assistanceTracking });

Actions.callTechnician = () => showToast(`Llamando a ${ASSISTANCE_CASE.tecnico}…`, "info");

Actions.technicianArrived = () => {
  ASSISTANCE_CASE.resuelto = true;
  Router.navigate("assistance-close");
};

function render_assistanceClose() {
  if (!ASSISTANCE_CASE) return emptyState("support_agent", "No hay un caso para cerrar", "", null, "");
  return `
  ${pageHeader("Cerrar Caso de Asistencia")}
  <div class="screen-pad">
    <div class="card text-center">
      <span class="material-symbols-outlined" style="font-size:38px;color:var(--color-success);">build_circle</span>
      <h3 class="text-h3" style="margin:8px 0 2px;">${ASSISTANCE_CASE.tecnico} resolvió el problema</h3>
      <p class="text-secondary">Caso ${ASSISTANCE_CASE.numero} · ${ASSISTANCE_CASE.categoria}</p>
    </div>

    <div class="section-title">¿El problema fue resuelto?</div>
    <div class="row" style="gap:10px;">
      <button class="btn btn-secondary" data-action="notResolved">No</button>
      <button class="btn btn-primary" data-action="confirmResolved">Sí, resuelto</button>
    </div>

    <div id="rating-section" class="hidden">
      <div class="section-title">Califica la atención recibida</div>
      <div class="card">
        <div class="star-rating" id="star-rating">
          ${[1,2,3,4,5].map(n => `<button data-action="rateStar" data-value="${n}"><i class="fa-solid fa-star"></i></button>`).join("")}
        </div>
      </div>
      <button class="btn btn-primary" style="margin-top:20px;" data-action="closeCase">Cerrar Caso</button>
    </div>
  </div>`;
}
Router.register("assistance-close", { render: render_assistanceClose });

let assistanceRating = 0;

Actions.notResolved = () => showToast("Seguimos monitoreando tu caso, el técnico permanecerá en sitio", "info");

Actions.confirmResolved = () => {
  document.getElementById("rating-section").classList.remove("hidden");
  assistanceRating = 0;
};

Actions.rateStar = (el) => {
  assistanceRating = parseInt(el.dataset.value, 10);
  document.querySelectorAll("#star-rating button").forEach((b, i) => {
    b.classList.toggle("filled", i < assistanceRating);
  });
};

Actions.closeCase = () => {
  if (assistanceRating === 0) { showToast("Selecciona una calificación", "warning"); return; }
  showToast("Caso cerrado exitosamente. Gracias por tu calificación", "success");
  ASSISTANCE_CASE = null;
  Router.navigate("home", { replace: true });
};
