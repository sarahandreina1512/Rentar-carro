/* =========================================================
   EASY CAR RENTAL & LEASING — App Shell
   ========================================================= */

/* ---------- Helpers de UI compartidos ---------- */

function pageHeader(title, opts = {}) {
  const backAttr = opts.action ? `data-action="${opts.action}"` : `data-back`;
  return `
  <div class="page-header">
    <button class="back-btn" ${backAttr} aria-label="Volver"><i class="fa-solid fa-arrow-left"></i></button>
    <h1 class="text-h1">${title}</h1>
  </div>`;
}

function rootHeader(title) {
  const unread = NOTIFICATIONS.filter(n => !n.leido).length;
  return `
  <div class="page-header">
    <button class="back-btn" data-action="openMenu" aria-label="Abrir menú"><i class="fa-solid fa-bars"></i></button>
    <h1 class="text-h1 grow">${title}</h1>
    <button class="back-btn" data-action="goRoute" data-route="notifications" aria-label="Notificaciones" style="position:relative;">
      <i class="fa-solid fa-bell"></i>
      ${unread > 0 ? `<span class="count-badge" style="position:absolute;top:-4px;right:-4px;">${unread}</span>` : ""}
    </button>
  </div>`;
}

function vehicleCardHTML(v, badge) {
  const media = v.imagen
    ? `<img src="${v.imagen}" alt="${v.nombre}" loading="lazy">`
    : `<span class="material-symbols-outlined">${v.icon}</span>`;
  return `
  <button class="card vehicle-card w-full" style="text-align:left;border:none;" data-action="openVehicle" data-id="${v.id}">
    <div class="thumb" style="${v.imagen ? "" : `background:${v.color};`}">
      ${media}
      ${badge ? `<span class="badge ${badge.cls} badge-overlay">${badge.label}</span>` : ""}
    </div>
    <div class="info">
      <div>
        <div class="name">${v.nombre}</div>
        <div class="meta">${v.categoria} · ${v.ciudad}</div>
      </div>
      <div class="row-between">
        <span class="stars"><i class="fa-solid fa-star"></i> ${v.rating.toFixed(1)} · ${v.autonomia} km</span>
      </div>
      <div class="price" style="color:var(--color-accent);">${formatUSD(v.precio)} <span>/día</span></div>
    </div>
  </button>`;
}

function emptyState(icon, title, desc, actionLabel, actionAttrs) {
  return `
  <div class="empty-state">
    <span class="material-symbols-outlined">${icon}</span>
    <h3>${title}</h3>
    <p class="text-secondary">${desc}</p>
    ${actionLabel ? `<button class="btn btn-secondary" style="width:auto;padding:10px 24px;margin-top:6px;" ${actionAttrs}>${actionLabel}</button>` : ""}
  </div>`;
}

function hasActiveRental() {
  return ACTIVE_RENTAL && ACTIVE_RENTAL.vigente;
}

function getVehicleById(id) {
  return VEHICLES.find(v => v.id === id);
}

/* ---------- Pantallas principales de navegación ---------- */

function render_home() {
  const unread = NOTIFICATIONS.filter(n => !n.leido).length;
  return `
  <div class="user-header">
    <div class="top-row">
      <button class="icon-btn" data-action="openMenu" aria-label="Abrir menú">
        <i class="fa-solid fa-bars"></i>
      </button>
      <button class="icon-btn" data-action="goRoute" data-route="notifications" aria-label="Notificaciones">
        <i class="fa-solid fa-bell"></i>
        ${unread > 0 ? `<span class="count-badge" style="position:absolute;top:-4px;right:-4px;">${unread}</span>` : ""}
      </button>
    </div>
    <div class="greeting" style="margin-top:16px;">Hola,</div>
    <div class="name">${AppState.currentUser ? AppState.currentUser.primerNombre : "Invitado"} 👋</div>
  </div>

  <div class="screen-pad" style="padding-top:0;">
    <div class="rental-card">
      ${hasActiveRental() ? `
        <div class="row-between">
          <span class="text-caption" style="text-transform:uppercase;letter-spacing:0.5px;color:var(--color-accent);font-weight:700;">Alquiler activo</span>
          <span class="badge ${ACTIVE_RENTAL.estadoVehiculo === 'Desbloqueado' ? 'badge-available' : 'badge-reserved'}">${ACTIVE_RENTAL.estadoVehiculo}</span>
        </div>
        <div class="row" style="margin-top:10px;">
          <div class="icon-circle"><span class="material-symbols-outlined">directions_car</span></div>
          <div class="grow">
            <div class="text-h3" style="font-size:16px;">${ACTIVE_RENTAL.vehiculo}</div>
            <div class="text-secondary">${ACTIVE_RENTAL.fechaInicio} — ${ACTIVE_RENTAL.fechaFin}</div>
          </div>
        </div>
        <div class="row" style="margin-top:14px;gap:10px;">
          <button class="btn btn-secondary btn-sm" data-action="goRoute" data-route="vehicle-unlock">Desbloquear</button>
          <button class="btn btn-secondary btn-sm" data-action="goRoute" data-route="vehicle-location">Ubicación</button>
        </div>
      ` : emptyState("directions_car", "No tienes alquileres activos", "Explora nuestro inventario de vehículos eléctricos.", "Explorar vehículos", `data-action="goRoute" data-route="inventory"`)}
    </div>

    <div class="section-title">Nuestra flota destacada</div>
    <div class="stack">
      ${VEHICLES.slice(0, 2).map(v => vehicleCardHTML(v, { cls: "badge-available", label: "Disponible" })).join("")}
    </div>
  </div>`;
}

function render_rentals() {
  return `
  ${rootHeader("Mis Alquileres")}
  <div class="screen-pad">
    ${hasActiveRental() ? `
      <div class="text-caption" style="text-transform:uppercase;margin-bottom:8px;">Activo</div>
      <div class="card">
        <div class="row-between">
          <span class="text-h3" style="font-size:16px;">${ACTIVE_RENTAL.vehiculo}</span>
          <span class="badge ${ACTIVE_RENTAL.estadoVehiculo === 'Desbloqueado' ? 'badge-available' : 'badge-reserved'}">${ACTIVE_RENTAL.estadoVehiculo}</span>
        </div>
        <div class="text-secondary" style="margin-top:4px;">${ACTIVE_RENTAL.ciudad} · ${ACTIVE_RENTAL.fechaInicio} - ${ACTIVE_RENTAL.fechaFin}</div>
        <div class="row" style="margin-top:14px;gap:10px;">
          <button class="btn btn-primary btn-sm" data-action="goRoute" data-route="vehicle-unlock">Desbloquear</button>
          <button class="btn btn-secondary btn-sm" data-action="goRoute" data-route="vehicle-lock">Bloquear</button>
        </div>
        <div class="row" style="margin-top:10px;gap:10px;">
          <button class="btn btn-tertiary btn-sm" data-action="goRoute" data-route="vehicle-location">Ver ubicación</button>
          <button class="btn btn-tertiary btn-sm" data-action="goRoute" data-route="assistance-report">Reportar incidencia</button>
        </div>
      </div>
    ` : emptyState("car_rental", "No tienes alquileres activos", "Reserva un vehículo eléctrico desde nuestro inventario.", "Explorar vehículos", `data-action="goRoute" data-route="inventory"`)}

    <div class="section-title">Explorar más vehículos</div>
    <button class="btn btn-secondary" data-action="goRoute" data-route="inventory">Ir al inventario</button>
  </div>`;
}

function render_account_hub() {
  return `
  ${rootHeader("Cuenta")}
  <div class="screen-pad">
    <div class="card row">
      <div class="icon-circle" style="background:var(--color-accent);color:#fff;"><i class="fa-solid fa-user"></i></div>
      <div class="grow">
        <div class="text-h3" style="font-size:16px;">${MOCK_USER.nombre}</div>
        <div class="text-secondary">${MOCK_USER.correo}</div>
      </div>
    </div>

    <div class="section-title">Financiero</div>
    <div class="stack">
      <button class="list-item w-full" style="border:none;text-align:left;" data-action="goRoute" data-route="account-statement">
        <div class="icon-circle"><i class="fa-solid fa-file-invoice-dollar"></i></div>
        <div class="content"><div class="title">Estado de Cuenta</div><div class="text-secondary">Saldo, historial y pagos</div></div>
        <i class="fa-solid fa-chevron-right text-secondary"></i>
      </button>
      <button class="list-item w-full" style="border:none;text-align:left;" data-action="goRoute" data-route="payments-center">
        <div class="icon-circle"><i class="fa-solid fa-credit-card"></i></div>
        <div class="content"><div class="title">Centro de Cobros</div><div class="text-secondary">Cobros pendientes por vencer</div></div>
        <i class="fa-solid fa-chevron-right text-secondary"></i>
      </button>
    </div>

    <div class="section-title">Soporte</div>
    <div class="stack">
      <button class="list-item w-full" style="border:none;text-align:left;" data-action="goRoute" data-route="assistance-report">
        <div class="icon-circle"><i class="fa-solid fa-truck-medical"></i></div>
        <div class="content"><div class="title">Asistencia en Carretera</div><div class="text-secondary">Reporta una incidencia</div></div>
        <i class="fa-solid fa-chevron-right text-secondary"></i>
      </button>
      <button class="list-item w-full" style="border:none;text-align:left;" data-action="goRoute" data-route="complaints-list">
        <div class="icon-circle"><i class="fa-solid fa-comment-dots"></i></div>
        <div class="content"><div class="title">Quejas y Reclamos</div><div class="text-secondary">Crea y da seguimiento a tus casos</div></div>
        <i class="fa-solid fa-chevron-right text-secondary"></i>
      </button>
    </div>

    <button class="btn btn-tertiary" style="margin-top:24px;color:var(--color-error);" data-action="logout">Cerrar sesión</button>
  </div>`;
}

Router.register("home", { render: render_home, navKey: "home" });
Router.register("rentals", { render: render_rentals, navKey: "rentals" });
Router.register("account", { render: render_account_hub, navKey: "account" });

Actions.goRoute = (el) => Router.navigate(el.dataset.route);
Actions.logout = () => {
  AppState.isLoggedIn = false;
  AppState.currentUser = null;
  Router.stack = [];
  closeMenuIfOpen();
  Router.navigate("login", { replace: true });
};

/* ---------- Menú lateral (drawer) ---------- */

const MENU_ITEMS = [
  { route: "inventory", icon: "directions_car", label: "Inventario", material: true },
  { route: "account-statement", icon: "fa-file-invoice-dollar", label: "Estado de Cuenta" },
  { route: "payments-center", icon: "fa-credit-card", label: "Centro de Cobros" },
  { route: "vehicle-unlock", icon: "fa-lock-open", label: "Desbloquear Vehículo" },
  { route: "vehicle-lock", icon: "fa-lock", label: "Bloquear Vehículo" },
  { route: "vehicle-location", icon: "fa-location-dot", label: "Ubicación de Vehículo" },
  { route: "assistance-report", icon: "fa-truck-medical", label: "Asistencia en Carretera" },
  { route: "complaints-list", icon: "fa-comment-dots", label: "Quejas y Reclamos" },
  { route: "maintenance", icon: "fa-calendar-check", label: "Mantenimiento" },
  { route: "notifications", icon: "fa-bell", label: "Notificaciones" },
];

function renderSideMenu() {
  return `
  <div class="menu-overlay" data-action="closeMenu">
    <div class="menu-panel">
      <div class="menu-header">
        <div class="menu-avatar"><i class="fa-solid fa-user"></i></div>
        <div>
          <div class="text-body" style="font-weight:700;">${MOCK_USER.nombre}</div>
          <div class="text-caption">${MOCK_USER.correo}</div>
        </div>
      </div>
      <div class="menu-list">
        ${MENU_ITEMS.map(item => `
          <button class="menu-item" data-action="goMenuRoute" data-route="${item.route}">
            <span class="menu-item-icon">${item.material ? `<span class="material-symbols-outlined">${item.icon}</span>` : `<i class="fa-solid ${item.icon}"></i>`}</span>
            <span>${item.label}</span>
            <i class="fa-solid fa-chevron-right" style="margin-left:auto;font-size:12px;color:var(--color-neutral);"></i>
          </button>
        `).join("")}
      </div>
      <button class="menu-item menu-logout" data-action="logout">
        <span class="menu-item-icon"><i class="fa-solid fa-arrow-right-from-bracket"></i></span>
        <span>Cerrar sesión</span>
      </button>
    </div>
  </div>`;
}

Actions.openMenu = () => {
  const root = document.getElementById("side-menu-root");
  root.innerHTML = renderSideMenu();
  requestAnimationFrame(() => {
    const overlay = root.querySelector(".menu-overlay");
    const panel = root.querySelector(".menu-panel");
    if (overlay) overlay.classList.add("open");
    if (panel) panel.classList.add("open");
  });
};

function closeMenuIfOpen() {
  const root = document.getElementById("side-menu-root");
  if (root) root.innerHTML = "";
}

Actions.closeMenu = () => closeMenuIfOpen();

Actions.goMenuRoute = (el) => {
  closeMenuIfOpen();
  Router.navigate(el.dataset.route);
};

/* ---------- Delegación global de acciones ---------- */

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (Actions[action]) {
    Actions[action](el, e);
  }
});

/* ---------- Navegación inferior ---------- */

document.getElementById("bottom-nav").addEventListener("click", (e) => {
  const btn = e.target.closest(".nav-item");
  if (!btn) return;
  const route = btn.dataset.route;
  Router.stack = [];
  closeMenuIfOpen();
  Router.navigate(route, { replace: true });
});

/* ---------- Inicialización ---------- */

document.addEventListener("DOMContentLoaded", () => {
  Router.navigate("login");
});
