/* =========================================================
   LOCALIZACIÓN DE VEHÍCULO — Ver Ubicación (7.1) y Ruta / Señal (7.2)
   ========================================================= */

function render_vehicleLocation() {
  if (!hasActiveRental()) {
    return `${pageHeader("Localización de Vehículo")}<div class="screen-pad">${emptyState("directions_car", "No tienes alquileres activos", "Necesitas un alquiler vigente para ubicar tu vehículo.", "Ver mis alquileres", `data-action="goRoute" data-route="rentals"`)}</div>`;
  }
  const battery = AppState.vehicleBattery ?? 78;
  return `
  ${pageHeader("Ubicación del Vehículo")}
  <div class="screen-pad">
    <div class="card" style="padding:0;overflow:hidden;">
      <div class="map-box">
        <div class="map-pin" style="left:55%;top:45%;"><i class="fa-solid fa-car"></i></div>
      </div>
      <div style="padding:14px;">
        <div class="row-between">
          <div>
            <div class="text-h3" style="font-size:16px;">${ACTIVE_RENTAL.vehiculo}</div>
            <div class="text-secondary">Av. Francisco de Miranda, Caracas</div>
          </div>
          <span class="badge ${ACTIVE_RENTAL.estadoVehiculo === "Desbloqueado" ? "badge-available" : "badge-reserved"}">${ACTIVE_RENTAL.estadoVehiculo}</span>
        </div>
        <div class="battery-gauge" style="margin-top:12px;">
          <i class="fa-solid fa-battery-three-quarters" style="color:var(--color-success);"></i>
          <div class="battery-track"><div class="battery-fill" style="width:${battery}%;"></div></div>
          <span class="text-caption" style="font-weight:700;">${battery}%</span>
        </div>
      </div>
    </div>

    <div class="row" style="gap:10px;margin-top:20px;">
      <button class="btn btn-secondary" data-action="goToRoute" data-mode="route"><i class="fa-solid fa-route"></i>&nbsp; Cómo llegar</button>
      <button class="btn btn-secondary" data-action="goToRoute" data-mode="sound"><i class="fa-solid fa-volume-high"></i>&nbsp; Activar señal</button>
    </div>
  </div>`;
}
Router.register("vehicle-location", { render: render_vehicleLocation });

Actions.goToRoute = (el) => Router.navigate("vehicle-route", { params: el.dataset.mode });

function render_vehicleRoute(mode) {
  return `
  ${pageHeader(mode === "sound" ? "Activar Señal Sonora" : "Cómo Llegar")}
  <div class="screen-pad">
    <div class="segmented" style="margin-bottom:16px;">
      <button class="${mode !== "sound" ? "active" : ""}" data-action="goRoute" data-route="vehicle-route">Cómo llegar</button>
      <button class="${mode === "sound" ? "active" : ""}" data-action="goToRouteSound">Activar señal</button>
    </div>
    <div id="route-content">
      ${mode === "sound" ? renderSoundPanel() : renderRoutePanel()}
    </div>
  </div>`;
}
Router.register("vehicle-route", { render: (p) => render_vehicleRoute(p || "route") });
Actions.goToRouteSound = () => Router.navigate("vehicle-route", { replace: true, params: "sound" });

function renderRoutePanel() {
  return `
    <div class="card" style="padding:0;overflow:hidden;">
      <div class="map-box">
        <div class="map-pin user-pin" style="left:30%;top:65%;"><i class="fa-solid fa-location-dot"></i></div>
        <div class="map-pin" style="left:65%;top:30%;"><i class="fa-solid fa-car"></i></div>
      </div>
    </div>
    <div class="card row-between" style="margin-top:14px;">
      <div><div class="text-caption">Distancia</div><div class="text-body" style="font-weight:700;">2.4 km</div></div>
      <div><div class="text-caption">Tiempo estimado</div><div class="text-body" style="font-weight:700;">7 min</div></div>
    </div>
    <div class="section-title">Instrucciones</div>
    <div class="card stack" style="gap:10px;">
      <div class="row"><i class="fa-solid fa-arrow-up" style="color:var(--color-secondary);"></i><span class="text-body">Continúa recto por Av. Francisco de Miranda (600 m)</span></div>
      <div class="row"><i class="fa-solid fa-arrow-right" style="color:var(--color-secondary);"></i><span class="text-body">Gira a la derecha en Calle Los Chaguaramos (1.1 km)</span></div>
      <div class="row"><i class="fa-solid fa-flag-checkered" style="color:var(--color-accent);"></i><span class="text-body">Llegarás a tu vehículo</span></div>
    </div>`;
}

function renderSoundPanel() {
  const activated = AppState.soundActivated;
  return `
    <div class="card text-center">
      <span class="material-symbols-outlined" style="font-size:44px;color:${activated ? "var(--color-success)" : "var(--color-secondary)"};">${activated ? "volume_up" : "campaign"}</span>
      <h3 class="text-h3" style="margin:10px 0 4px;">${activated ? "Señal sonora activada" : "Activar señal sonora"}</h3>
      <p class="text-secondary">${activated ? "Sigue el sonido para localizar el vehículo." : "El vehículo emitirá un sonido para ayudarte a encontrarlo."}</p>
      ${!activated ? `<button class="btn btn-primary" style="margin-top:14px;" data-action="activateSound">Activar señal sonora</button>` : ""}
    </div>`;
}

Actions.activateSound = (btn) => {
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> Verificando conexión…`;
  simulate(() => {
    const connected = Math.random() > 0.1;
    if (!connected) {
      showToast("No se pudo conectar", "error");
      btn.disabled = false;
      btn.innerHTML = original;
      return;
    }
    simulate(() => {
      const activated = Math.random() > 0.08;
      if (!activated) {
        showToast("No se pudo activar la señal", "error");
        btn.disabled = false;
        btn.innerHTML = original;
        return;
      }
      AppState.soundActivated = true;
      showToast("Señal sonora activada. Sigue el sonido para localizar el vehículo", "success");
      Router.navigate("vehicle-route", { replace: true, params: "sound" });
      AppState.soundActivated = false; // reset for next visit demo
    }, 900);
  }, 700);
};
