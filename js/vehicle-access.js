/* =========================================================
   DESBLOQUEO / BLOQUEO DE VEHÍCULO (6.1 y 6.2)
   ========================================================= */

function noActiveRentalBlock(title) {
  return `${pageHeader(title)}<div class="screen-pad">${emptyState("directions_car", "No tienes alquileres activos", "Necesitas un alquiler vigente para usar esta función.", "Ver mis alquileres", `data-action="goRoute" data-route="rentals"`)}</div>`;
}

/* ---------- 6.1 Desbloquear ---------- */

function render_vehicleUnlock() {
  if (!hasActiveRental()) return noActiveRentalBlock("Desbloquear Vehículo");
  if (ACTIVE_RENTAL.deudaPendiente) {
    return `${pageHeader("Desbloquear Vehículo")}<div class="screen-pad">${emptyState("credit_card_off", "Tienes deuda pendiente", "Salda tu saldo pendiente para poder desbloquear el vehículo.", "Ir a Centro de Cobros", `data-action="goRoute" data-route="payments-center"`)}</div>`;
  }
  const already = ACTIVE_RENTAL.estadoVehiculo === "Desbloqueado";
  return `
  ${pageHeader("Desbloquear Vehículo")}
  <div class="screen-pad">
    <div class="card">
      <div class="row-between">
        <span class="text-h3" style="font-size:16px;">${ACTIVE_RENTAL.vehiculo}</span>
        <span class="badge ${already ? "badge-available" : "badge-reserved"}">${ACTIVE_RENTAL.estadoVehiculo}</span>
      </div>
      <div class="text-secondary" style="margin-top:4px;">${ACTIVE_RENTAL.ciudad} · ${ACTIVE_RENTAL.fechaInicio} - ${ACTIVE_RENTAL.fechaFin}</div>
    </div>

    ${already ? `
      <div class="empty-state">
        <span class="material-symbols-outlined">lock_open</span>
        <h3>El vehículo ya está desbloqueado</h3>
        <p class="text-secondary">Puedes ingresar al vehículo con normalidad.</p>
      </div>
    ` : `
      <div class="section-title">Autenticación requerida</div>
      <div class="card text-center" id="auth-box">
        <span class="material-symbols-outlined" style="font-size:40px;color:var(--color-secondary);">fingerprint</span>
        <p class="text-secondary" style="margin:8px 0 0;">Autentícate con huella digital o PIN para continuar.</p>
        <button class="btn btn-secondary" style="margin-top:14px;" data-action="authenticate" data-target="unlock">Usar huella / PIN</button>
      </div>

      <button class="btn btn-primary" style="margin-top:24px;" id="unlock-btn" data-action="doUnlock" disabled>Desbloquear</button>
    `}
  </div>`;
}
Router.register("vehicle-unlock", { render: render_vehicleUnlock });

/* ---------- 6.2 Bloquear ---------- */

function render_vehicleLock() {
  if (!hasActiveRental()) return noActiveRentalBlock("Bloquear Vehículo");
  if (ACTIVE_RENTAL.deudaPendiente) {
    return `${pageHeader("Bloquear Vehículo")}<div class="screen-pad">${emptyState("credit_card_off", "Tienes deuda pendiente", "Salda tu saldo pendiente para continuar.", "Ir a Centro de Cobros", `data-action="goRoute" data-route="payments-center"`)}</div>`;
  }
  const isUnlocked = ACTIVE_RENTAL.estadoVehiculo === "Desbloqueado";
  return `
  ${pageHeader("Bloquear Vehículo")}
  <div class="screen-pad">
    <div class="card">
      <div class="row-between">
        <span class="text-h3" style="font-size:16px;">${ACTIVE_RENTAL.vehiculo}</span>
        <span class="badge ${isUnlocked ? "badge-available" : "badge-reserved"}">${ACTIVE_RENTAL.estadoVehiculo}</span>
      </div>
      <div class="text-secondary" style="margin-top:4px;">${ACTIVE_RENTAL.ciudad} · ${ACTIVE_RENTAL.fechaInicio} - ${ACTIVE_RENTAL.fechaFin}</div>
    </div>

    ${!isUnlocked ? `
      <div class="empty-state">
        <span class="material-symbols-outlined">lock</span>
        <h3>El vehículo ya está bloqueado</h3>
        <p class="text-secondary">No es necesario realizar ninguna acción adicional.</p>
      </div>
    ` : `
      <button class="btn btn-primary" style="margin-top:24px;" data-action="askLockConfirm">Bloquear</button>
    `}
  </div>`;
}
Router.register("vehicle-lock", { render: render_vehicleLock });

/* ---------- Autenticación biométrica simulada (desbloqueo) ---------- */

Actions.authenticate = (btn) => {
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner dark"></span>`;
  simulate(() => {
    const success = Math.random() > 0.12;
    if (!success) {
      showToast("Autenticación fallida. Intenta nuevamente", "error");
      btn.disabled = false;
      btn.innerHTML = original;
      return;
    }
    const box = document.getElementById("auth-box");
    box.innerHTML = `<span class="material-symbols-outlined" style="font-size:40px;color:var(--color-success);">verified_user</span><p class="text-body" style="font-weight:600;margin-top:8px;">Autenticación exitosa</p>`;
    document.getElementById("unlock-btn").disabled = false;
    showToast("Autenticación exitosa", "success");
  }, 1100);
};

Actions.doUnlock = (btn) => {
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> Enviando señal…`;
  simulate(() => {
    const success = Math.random() > 0.1;
    if (!success) {
      showToast("No se pudo desbloquear. Intenta nuevamente", "error");
      btn.disabled = false;
      btn.innerHTML = "Desbloquear";
      return;
    }
    ACTIVE_RENTAL.estadoVehiculo = "Desbloqueado";
    showToast("Vehículo desbloqueado exitosamente", "success");
    Router.navigate("rentals", { replace: true });
  }, 1300);
};

/* ---------- Confirmación de bloqueo ---------- */

Actions.askLockConfirm = () => {
  const screen = document.getElementById("screen");
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.innerHTML = `
    <div class="modal-box">
      <div class="icon-wrap"><span class="material-symbols-outlined">lock</span></div>
      <h3 class="text-h3">¿Estás seguro de bloquear el vehículo?</h3>
      <p class="text-secondary">No podrás acceder al vehículo hasta que lo desbloquees nuevamente.</p>
      <div class="row" style="gap:10px;margin-top:18px;">
        <button class="btn btn-secondary" id="lock-cancel">Cancelar</button>
        <button class="btn btn-danger" id="lock-confirm">Confirmar</button>
      </div>
    </div>`;
  screen.appendChild(modal);
  modal.querySelector("#lock-cancel").addEventListener("click", () => modal.remove());
  modal.querySelector("#lock-confirm").addEventListener("click", () => {
    modal.remove();
    doLockSignal();
  });
};

function doLockSignal() {
  showToast("Enviando señal de bloqueo…", "info", 1200);
  simulate(() => {
    const success = Math.random() > 0.1;
    if (!success) {
      showToast("No se pudo bloquear. Intenta nuevamente", "error");
      return;
    }
    ACTIVE_RENTAL.estadoVehiculo = "Bloqueado";
    showToast("Vehículo bloqueado exitosamente", "success");
    Router.navigate("rentals", { replace: true });
  }, 1200);
}
