/* =========================================================
   NOTIFICACIONES — Ver Notificaciones (10.1) y Configurar Preferencias (10.2)
   ========================================================= */

function render_notifications() {
  const unread = NOTIFICATIONS.filter(n => !n.leido).length;
  return `
  <div class="page-header">
    <button class="back-btn" data-back aria-label="Volver"><i class="fa-solid fa-arrow-left"></i></button>
    <h1 class="text-h1 grow">Notificaciones</h1>
    <button class="back-btn" data-action="goRoute" data-route="notification-settings" aria-label="Configuración"><i class="fa-solid fa-gear"></i></button>
  </div>
  <div class="screen-pad">
    ${NOTIFICATIONS.length === 0
      ? emptyState("notifications_off", "No hay notificaciones nuevas", "Te avisaremos cuando haya novedades.", null, "")
      : `
      ${unread > 0 ? `<p class="text-secondary">${unread} sin leer</p>` : ""}
      <div class="stack" id="notif-list">
        ${NOTIFICATIONS.map(n => `
          <button class="list-item w-full ${!n.leido ? "unread" : ""}" style="text-align:left;" data-action="openNotification" data-id="${n.id}">
            <div class="icon-circle"><i class="fa-solid fa-bell"></i></div>
            <div class="content">
              <div class="title-row"><span class="title">${n.titulo}</span>${!n.leido ? `<span class="count-badge">•</span>` : ""}</div>
              <div class="text-caption">${n.fecha} · ${n.hora}</div>
            </div>
          </button>
        `).join("")}
      </div>`}
  </div>`;
}
Router.register("notifications", { render: render_notifications });

function render_notificationDetail(id) {
  const n = NOTIFICATIONS.find(x => x.id === id);
  if (!n) return emptyState("notifications", "Notificación no encontrada", "", null, "");
  n.leido = true;
  return `
  ${pageHeader("Detalle de Notificación", { action: "backToNotifications" })}
  <div class="screen-pad">
    <div class="card">
      <div class="text-h3">${n.titulo}</div>
      <div class="text-caption" style="margin:4px 0 12px;">${n.fecha} · ${n.hora}</div>
      <p class="text-body" style="margin:0;">${n.contenido}</p>
    </div>
    <div class="row" style="gap:10px;margin-top:20px;">
      <button class="btn btn-secondary" data-action="backToNotifications">Volver al listado</button>
      <button class="btn btn-primary" data-action="goToRelatedModule" data-mod="${n.modulo}">Ir al módulo relacionado</button>
    </div>
  </div>`;
}
Router.register("notification-detail", { render: (p) => render_notificationDetail(p) });

Actions.openNotification = (el) => Router.navigate("notification-detail", { params: el.dataset.id });
Actions.backToNotifications = () => Router.navigate("notifications", { replace: true });

const NOTIF_MODULE_ROUTES = {
  payments: "payments-center",
  maintenance: "maintenance",
  rentals: "rentals",
  home: "home",
};
Actions.goToRelatedModule = (el) => {
  const route = NOTIF_MODULE_ROUTES[el.dataset.mod] || "home";
  Router.stack = [];
  Router.navigate(route, { replace: true });
};

/* ---------- 10.2 Configurar Preferencias ---------- */

const PREF_LABELS = {
  alquiler: ["Alquiler", "Confirmaciones, recordatorios y cambios de estado"],
  cobros: ["Cobros", "Pagos próximos a vencer y comprobantes"],
  seguridad: ["Seguridad", "Bloqueo, desbloqueo y accesos al vehículo"],
  mantenimiento: ["Mantenimiento", "Servicios programados y recordatorios"],
  promocionales: ["Promocionales", "Ofertas, descuentos y novedades"],
};

function render_notificationSettings() {
  return `
  ${pageHeader("Preferencias de Notificación", { action: "backToNotifications" })}
  <div class="screen-pad">
    <div class="card stack" style="gap:16px;">
      ${Object.keys(PREF_LABELS).map(key => `
        <div class="row-between">
          <div>
            <div class="text-body" style="font-weight:600;">${PREF_LABELS[key][0]}</div>
            <div class="text-caption">${PREF_LABELS[key][1]}</div>
          </div>
          <button class="toggle ${NOTIFICATION_PREFS[key] ? "on" : ""}" data-action="toggleNotifPref" data-key="${key}" aria-label="${PREF_LABELS[key][0]}"></button>
        </div>
      `).join("")}
    </div>
    <button class="btn btn-primary" style="margin-top:24px;" data-action="saveNotifPrefs">Guardar preferencias</button>
  </div>`;
}
Router.register("notification-settings", { render: render_notificationSettings });

Actions.toggleNotifPref = (el) => {
  const key = el.dataset.key;
  NOTIFICATION_PREFS[key] = !NOTIFICATION_PREFS[key];
  el.classList.toggle("on");
};

Actions.saveNotifPrefs = (btn) => {
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;
  simulate(() => {
    const success = Math.random() > 0.06;
    btn.disabled = false;
    btn.innerHTML = original;
    if (!success) {
      showToast("Error al guardar. Intenta nuevamente", "error");
      return;
    }
    showToast("Preferencias guardadas exitosamente", "success");
    Router.navigate("more", { replace: true });
  }, 900);
};
