/* =========================================================
   INVENTARIO — Buscar Vehículos (2.1) y Detalle del Vehículo (2.2)
   ========================================================= */

const CITIES = ["Caracas", "Valencia", "Maracaibo", "Barquisimeto", "Maturín", "Puerto Ordaz", "Mérida", "San Cristóbal", "Porlamar"];
const CATEGORIES = ["Todas", "Sedán", "SUV", "Furgoneta"];

function render_inventory() {
  const list = AppState.searchResults || VEHICLES;
  return `
  ${rootHeader("Inventario")}
  <div class="screen-pad">
    <div class="card stack">
      <div class="field">
        <label for="f-ciudad">Ciudad</label>
        <select class="input" id="f-ciudad">
          <option value="">Selecciona una ciudad</option>
          ${CITIES.map(c => `<option value="${c}">${c}</option>`).join("")}
        </select>
      </div>
      <div class="row" style="gap:10px;">
        <div class="field grow">
          <label for="f-inicio">Fecha inicio</label>
          <input class="input" id="f-inicio" type="date">
        </div>
        <div class="field grow">
          <label for="f-fin">Fecha devolución</label>
          <input class="input" id="f-fin" type="date">
        </div>
      </div>
      <div class="field">
        <label for="f-cat">Categoría</label>
        <select class="input" id="f-cat">
          ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join("")}
        </select>
      </div>
      <button class="btn btn-primary" data-action="searchVehicles">Buscar</button>
    </div>

    <div class="section-title">Vehículos disponibles</div>
    <div id="inventory-results" class="stack">
      ${list.map(v => vehicleCardHTML(v, { cls: "badge-available", label: "Disponible" })).join("")}
    </div>
  </div>`;
}

function render_vehicleDetail() {
  const v = AppState.selectedVehicle;
  if (!v) return emptyState("directions_car", "Vehículo no encontrado", "Vuelve al inventario para seleccionar un vehículo.", "Ir al inventario", `data-action="goRoute" data-route="inventory"`);

  return `
  ${pageHeader("Detalle del Vehículo")}
  <div class="screen-pad">
    <div class="card" style="padding:0;overflow:hidden;">
      <div style="height:180px;${v.imagen ? "" : `background:${v.color};`}display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;">
        ${v.imagen
          ? `<img src="${v.imagen}" alt="${v.nombre}" style="width:100%;height:100%;object-fit:cover;">`
          : `<span class="material-symbols-outlined" style="font-size:74px;color:rgba(255,255,255,0.9);">${v.icon}</span>`}
        <span class="badge badge-available" style="position:absolute;top:12px;left:12px;">Disponible</span>
      </div>
      <div style="padding:16px;">
        <div class="row-between">
          <h2 class="text-h2">${v.nombre}</h2>
          <span class="stars"><i class="fa-solid fa-star"></i> ${v.rating.toFixed(1)}</span>
        </div>
        <div class="text-secondary">${v.categoria} · ${v.ciudad}</div>
        <div class="text-h1" style="margin-top:10px;">${formatUSD(v.precio)} <span class="text-secondary" style="font-size:14px;font-weight:500;">/ día</span></div>
      </div>
    </div>

    <div class="section-title">Especificaciones técnicas</div>
    <div class="card stack" style="gap:10px;">
      ${v.especificaciones.map(s => `<div class="row"><i class="fa-solid fa-circle-check" style="color:var(--color-success);font-size:13px;"></i><span class="text-body">${s}</span></div>`).join("")}
    </div>

    <div class="section-title">Disponibilidad</div>
    <div class="card">
      <p class="text-secondary" style="margin:0 0 8px;">Próximas fechas disponibles en ${v.ciudad}:</p>
      <div class="row" style="flex-wrap:wrap;gap:8px;">
        ${["Hoy", "Mañana", "Vie 31", "Sáb 01", "Dom 02"].map(d => `<span class="badge badge-neutral" style="text-transform:none;">${d}</span>`).join("")}
      </div>
    </div>

    <div class="section-title">Cargos adicionales estimados</div>
    <div class="card stack" style="gap:8px;">
      <div class="row-between text-body"><span>Seguro básico</span><span>Incluido</span></div>
      <div class="row-between text-body"><span>Seguro ampliado (opcional)</span><span>${formatUSD(8)}/día</span></div>
      <div class="row-between text-body"><span>Conductor adicional (opcional)</span><span>${formatUSD(5)}/día</span></div>
    </div>

    <div class="row" style="gap:10px;margin-top:24px;">
      <button class="btn btn-secondary" data-back>Volver</button>
      <button class="btn btn-primary" data-action="startReservation">Reservar</button>
    </div>
  </div>`;
}

Router.register("inventory", { render: render_inventory, navKey: "inventory" });
Router.register("vehicle-detail", { render: render_vehicleDetail });

Actions.openVehicle = (el) => {
  const v = getVehicleById(el.dataset.id);
  AppState.selectedVehicle = v;
  Router.navigate("vehicle-detail");
};

Actions.searchVehicles = (btn) => {
  const ciudad = document.getElementById("f-ciudad").value;
  const inicio = document.getElementById("f-inicio").value;
  const fin = document.getElementById("f-fin").value;
  const cat = document.getElementById("f-cat").value;

  [["f-ciudad", ciudad], ["f-inicio", inicio], ["f-fin", fin]].forEach(([id, val]) => {
    document.getElementById(id).classList.toggle("error", !val);
  });

  if (!ciudad || !inicio || !fin) {
    showToast("Completa todos los campos", "warning");
    return;
  }
  if (new Date(fin) <= new Date(inicio)) {
    showToast("La fecha de devolución debe ser posterior a la de inicio", "warning");
    document.getElementById("f-fin").classList.add("error");
    return;
  }

  const resultsBox = document.getElementById("inventory-results");
  resultsBox.innerHTML = `
    <div class="skeleton" style="height:98px;"></div>
    <div class="skeleton" style="height:98px;"></div>`;

  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;

  simulate(() => {
    btn.disabled = false;
    btn.innerHTML = original;
    const results = VEHICLES.filter(v => v.ciudad === ciudad && (cat === "Todas" || !cat || v.categoria === cat));
    AppState.searchResults = results;
    AppState.searchParams = { ciudad, inicio, fin, cat };

    if (results.length === 0) {
      resultsBox.innerHTML = emptyState("search_off", "No hay vehículos disponibles", `No encontramos vehículos en ${ciudad} para las fechas seleccionadas.`, "Ajustar filtros", `data-action="clearSearch"`);
      return;
    }
    resultsBox.innerHTML = results.map(v => vehicleCardHTML(v, { cls: "badge-available", label: "Disponible" })).join("");
    showToast(`${results.length} vehículo(s) encontrado(s)`, "success");
  }, 1000);
};

Actions.clearSearch = () => {
  AppState.searchResults = null;
  Router.navigate("inventory", { replace: true });
};
