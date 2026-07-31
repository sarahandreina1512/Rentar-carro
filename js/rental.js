/* =========================================================
   ALQUILER — Configurar Reserva (3.1) y Completar Datos y Pagar (3.2)
   ========================================================= */

function daysBetween(a, b) {
  const d1 = new Date(a), d2 = new Date(b);
  return Math.max(1, Math.round((d2 - d1) / 86400000));
}

function todayISO(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function stepTrack(current) {
  const steps = ["configure", "summary", "driver", "payment", "confirm"];
  return `<div class="step-track">${steps.map(s => {
    const idx = steps.indexOf(s), curIdx = steps.indexOf(current);
    const cls = idx < curIdx ? "done" : (idx === curIdx ? "current" : "");
    return `<div class="dot ${cls}"></div>`;
  }).join("")}</div>`;
}

Actions.startReservation = () => {
  const v = AppState.selectedVehicle;
  if (!v) return;
  AppState.reservationDraft = {
    vehicle: v,
    ciudad: v.ciudad,
    inicio: (AppState.searchParams && AppState.searchParams.inicio) || todayISO(1),
    fin: (AppState.searchParams && AppState.searchParams.fin) || todayISO(4),
    seguroAmpliado: false,
    conductorAdicional: false,
  };
  Router.navigate("reserve-configure");
};

/* ---------- 1. Configurar Reserva ---------- */

function render_reserveConfigure() {
  const d = AppState.reservationDraft;
  if (!d) return emptyState("directions_car", "No hay una reserva en curso", "Selecciona un vehículo desde el inventario.", "Ir al inventario", `data-action="goRoute" data-route="inventory"`);
  return `
  ${pageHeader("Configurar Reserva")}
  ${stepTrack("configure")}
  <div class="screen-pad" style="padding-top:0;">
    <div class="card stack">
      <div class="field">
        <label>Ciudad de recogida</label>
        <input class="input" value="${d.ciudad}" disabled>
      </div>
      <div class="row" style="gap:10px;">
        <div class="field grow">
          <label for="rc-inicio">Fecha de recogida</label>
          <input class="input" id="rc-inicio" type="date" value="${d.inicio}">
        </div>
        <div class="field grow">
          <label for="rc-fin">Fecha de devolución</label>
          <input class="input" id="rc-fin" type="date" value="${d.fin}">
        </div>
      </div>
    </div>

    <div class="section-title">Servicios adicionales (opcional)</div>
    <div class="card stack" style="gap:14px;">
      <div class="row-between">
        <div>
          <div class="text-body" style="font-weight:600;">Seguro ampliado</div>
          <div class="text-caption">Cobertura total ante daños · $8/día</div>
        </div>
        <button class="toggle ${d.seguroAmpliado ? "on" : ""}" data-action="toggleAddon" data-key="seguroAmpliado" aria-label="Seguro ampliado"></button>
      </div>
      <div class="row-between">
        <div>
          <div class="text-body" style="font-weight:600;">Conductor adicional</div>
          <div class="text-caption">Autoriza a otra persona a conducir · $5/día</div>
        </div>
        <button class="toggle ${d.conductorAdicional ? "on" : ""}" data-action="toggleAddon" data-key="conductorAdicional" aria-label="Conductor adicional"></button>
      </div>
    </div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="continueToSummary">Continuar</button>
  </div>`;
}

Router.register("reserve-configure", { render: render_reserveConfigure });

Actions.toggleAddon = (el) => {
  const key = el.dataset.key;
  AppState.reservationDraft[key] = !AppState.reservationDraft[key];
  el.classList.toggle("on");
};

Actions.continueToSummary = () => {
  const inicio = document.getElementById("rc-inicio").value;
  const fin = document.getElementById("rc-fin").value;
  if (!inicio || !fin || new Date(fin) <= new Date(inicio)) {
    showToast("Las fechas no son válidas", "warning");
    document.getElementById("rc-fin").classList.add("error");
    return;
  }
  AppState.reservationDraft.inicio = inicio;
  AppState.reservationDraft.fin = fin;
  Router.navigate("reserve-summary");
};

/* ---------- 2. Resumen del Alquiler ---------- */

function costBreakdown(d) {
  const days = daysBetween(d.inicio, d.fin);
  const base = days * d.vehicle.precio;
  const seguro = d.seguroAmpliado ? days * 8 : 0;
  const conductor = d.conductorAdicional ? days * 5 : 0;
  const total = base + seguro + conductor;
  return { days, base, seguro, conductor, total };
}

function render_reserveSummary() {
  const d = AppState.reservationDraft;
  if (!d) return emptyState("event_busy", "No hay una reserva en curso", "Comienza una nueva reserva desde el inventario.", "Ir al inventario", `data-action="goRoute" data-route="inventory"`);
  const c = costBreakdown(d);
  return `
  ${pageHeader("Resumen del Alquiler")}
  ${stepTrack("summary")}
  <div class="screen-pad" style="padding-top:0;">
    <div class="card row">
      <div class="icon-circle" style="background:${d.vehicle.color};color:#fff;"><span class="material-symbols-outlined">${d.vehicle.icon}</span></div>
      <div class="grow">
        <div class="text-h3" style="font-size:16px;">${d.vehicle.nombre}</div>
        <div class="text-secondary">${d.ciudad} · ${d.vehicle.categoria}</div>
      </div>
    </div>

    <div class="section-title">Fechas confirmadas</div>
    <div class="card row-between">
      <div><div class="text-caption">Recogida</div><div class="text-body" style="font-weight:600;">${d.inicio}</div></div>
      <i class="fa-solid fa-arrow-right text-secondary"></i>
      <div><div class="text-caption">Devolución</div><div class="text-body" style="font-weight:600;">${d.fin}</div></div>
    </div>

    <div class="section-title">Desglose de costos</div>
    <div class="card stack" style="gap:8px;">
      <div class="row-between text-body"><span>${d.vehicle.nombre} × ${c.days} día(s)</span><span>${formatUSD(c.base)}</span></div>
      ${d.seguroAmpliado ? `<div class="row-between text-body"><span>Seguro ampliado</span><span>${formatUSD(c.seguro)}</span></div>` : ""}
      ${d.conductorAdicional ? `<div class="row-between text-body"><span>Conductor adicional</span><span>${formatUSD(c.conductor)}</span></div>` : ""}
      <div style="border-top:1px solid var(--color-background);margin:4px 0;"></div>
      <div class="row-between text-h3" style="font-size:16px;"><span>Total estimado</span><span>${formatUSD(c.total)}</span></div>
    </div>

    <div class="row" style="gap:10px;margin-top:24px;">
      <button class="btn btn-secondary" data-action="goRoute" data-route="reserve-configure">Modificar Reserva</button>
      <button class="btn btn-primary" data-action="goRoute" data-route="driver-info">Siguiente</button>
    </div>
  </div>`;
}

Router.register("reserve-summary", { render: render_reserveSummary });

/* ---------- 3. Completar Datos y Pagar — Datos del Conductor ---------- */

function render_driverInfo() {
  const u = MOCK_USER;
  return `
  ${pageHeader("Datos del Conductor")}
  ${stepTrack("driver")}
  <div class="screen-pad" style="padding-top:0;">
    <div class="card stack">
      <div class="row-between">
        <div><div class="text-caption">Nombre</div><div class="text-body" style="font-weight:600;">${u.nombre}</div></div>
      </div>
      <div class="row-between">
        <div><div class="text-caption">Cédula</div><div class="text-body" style="font-weight:600;">${u.cedula}</div></div>
      </div>
      <div class="row-between" id="phone-row">
        <div><div class="text-caption">Teléfono</div><div class="text-body" style="font-weight:600;" id="phone-value">${u.telefono}</div></div>
        <button class="btn btn-tertiary btn-sm" style="width:auto;" data-action="editField" data-field="phone">Editar</button>
      </div>
      <div class="row-between" id="email-row">
        <div><div class="text-caption">Correo</div><div class="text-body" style="font-weight:600;" id="email-value">${u.correo}</div></div>
        <button class="btn btn-tertiary btn-sm" style="width:auto;" data-action="editField" data-field="email">Editar</button>
      </div>
    </div>

    <div class="section-title">Foto de licencia de conducir</div>
    <div id="license-upload">
      ${u.licenciaFoto ? `
        <div class="card row-between">
          <div class="row"><i class="fa-solid fa-id-card" style="color:var(--color-success);"></i><span class="text-body">Licencia cargada correctamente</span></div>
          <button class="btn btn-tertiary btn-sm" style="width:auto;" data-action="uploadLicense">Cambiar</button>
        </div>
      ` : `
        <button class="upload-box w-full" style="border:1.5px dashed var(--color-neutral);background:rgba(124,146,153,0.06);" data-action="uploadLicense">
          <i class="fa-solid fa-camera"></i>
          <span class="text-body" style="font-weight:600;">Subir foto de licencia</span>
          <div class="text-caption">JPG o PNG, máximo 5MB</div>
        </button>
      `}
    </div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="continueToPayment">Siguiente</button>
  </div>`;
}

Router.register("driver-info", { render: render_driverInfo });

Actions.editField = (el) => {
  const field = el.dataset.field;
  const rowId = field === "phone" ? "phone-row" : "email-row";
  const current = field === "phone" ? MOCK_USER.telefono : MOCK_USER.correo;
  const row = document.getElementById(rowId);
  row.innerHTML = `
    <div class="field grow">
      <label>${field === "phone" ? "Teléfono" : "Correo"}</label>
      <input class="input" id="edit-${field}" value="${current}">
    </div>
    <button class="btn btn-primary btn-sm" style="width:auto;margin-left:8px;" data-action="saveField" data-field="${field}">Guardar</button>`;
};

Actions.saveField = (el) => {
  const field = el.dataset.field;
  const val = document.getElementById(`edit-${field}`).value.trim();
  if (!val) { showToast("Este campo no puede estar vacío", "warning"); return; }
  if (field === "phone") MOCK_USER.telefono = val; else MOCK_USER.correo = val;
  showToast("Dato actualizado", "success");
  Router.navigate("driver-info", { replace: true });
};

Actions.uploadLicense = (el) => {
  const original = el.innerHTML;
  el.innerHTML = `<div class="center-loading" style="padding:10px;"><span class="spinner dark"></span><span class="text-caption">Procesando imagen…</span></div>`;
  simulate(() => {
    MOCK_USER.licenciaFoto = true;
    showToast("Foto de licencia cargada", "success");
    Router.navigate("driver-info", { replace: true });
  }, 900);
};

Actions.continueToPayment = () => {
  if (!MOCK_USER.telefono || !MOCK_USER.correo || !MOCK_USER.licenciaFoto) {
    showToast("Completa todos los campos obligatorios, incluida la foto de licencia", "warning");
    return;
  }
  Router.navigate("payment-method");
};

/* ---------- 4. Método de Pago ---------- */

function render_paymentMethod() {
  const methods = MOCK_USER.metodosPago;
  return `
  ${pageHeader("Método de Pago")}
  ${stepTrack("payment")}
  <div class="screen-pad" style="padding-top:0;">
    ${methods.length === 0 ? `
      <div class="empty-state">
        <span class="material-symbols-outlined">credit_card_off</span>
        <h3>Sin métodos de pago</h3>
        <p class="text-secondary">Agrega una tarjeta para continuar con tu alquiler.</p>
      </div>
    ` : `
      <div class="section-title" style="margin-top:0;">Tarjetas registradas</div>
      <div class="stack" id="payment-methods-list">
        ${methods.map(m => `
          <button class="card row-between w-full ${AppState.selectedPaymentMethod === m.id ? "" : ""}" style="border:${AppState.selectedPaymentMethod === m.id ? "2px solid var(--color-secondary)" : "1px solid rgba(1,25,54,0.03)"};text-align:left;" data-action="selectPayment" data-id="${m.id}">
            <div class="row"><i class="fa-brands fa-cc-visa" style="font-size:22px;color:var(--color-secondary);"></i>
              <div><div class="text-body" style="font-weight:600;">${m.tipo} •••• ${m.ultimos4}</div><div class="text-caption">Vence ${m.vence}</div></div>
            </div>
            ${AppState.selectedPaymentMethod === m.id ? `<i class="fa-solid fa-circle-check" style="color:var(--color-success);"></i>` : `<i class="fa-regular fa-circle" style="color:var(--color-neutral);"></i>`}
          </button>
        `).join("")}
      </div>
    `}
    <button class="btn btn-secondary" style="margin-top:16px;" data-action="showAddCard">+ Agregar tarjeta</button>
    <div id="add-card-form"></div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="continueToTerms">Continuar</button>
  </div>`;
}

Router.register("payment-method", { render: render_paymentMethod });

Actions.selectPayment = (el) => {
  AppState.selectedPaymentMethod = el.dataset.id;
  Router.navigate("payment-method", { replace: true });
};

Actions.showAddCard = () => {
  const box = document.getElementById("add-card-form");
  box.innerHTML = `
    <div class="card stack" style="margin-top:14px;">
      <div class="field"><label>Número de tarjeta</label><input class="input" id="card-number" placeholder="0000 0000 0000 0000" maxlength="19"></div>
      <div class="row" style="gap:10px;">
        <div class="field grow"><label>Vencimiento</label><input class="input" id="card-exp" placeholder="MM/AA" maxlength="5"></div>
        <div class="field grow"><label>CVV</label><input class="input" id="card-cvv" placeholder="123" maxlength="4"></div>
      </div>
      <button class="btn btn-primary" data-action="saveCard">Guardar tarjeta</button>
    </div>`;
};

Actions.saveCard = (btn) => {
  const num = document.getElementById("card-number").value.replace(/\s/g, "");
  const exp = document.getElementById("card-exp").value.trim();
  const cvv = document.getElementById("card-cvv").value.trim();
  if (num.length < 12 || !exp.includes("/") || cvv.length < 3) {
    showToast("Verifica los datos de la tarjeta", "error");
    return;
  }
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;
  simulate(() => {
    const newCard = { id: uid("pm"), tipo: "Visa", ultimos4: num.slice(-4), vence: exp };
    MOCK_USER.metodosPago.push(newCard);
    AppState.selectedPaymentMethod = newCard.id;
    showToast("Tarjeta agregada exitosamente", "success");
    Router.navigate("payment-method", { replace: true });
  }, 1000);
};

Actions.continueToTerms = () => {
  if (!AppState.selectedPaymentMethod) {
    showToast("Selecciona un método de pago", "warning");
    return;
  }
  Router.navigate("confirm-terms");
};

/* ---------- 5. Términos y Confirmación ---------- */

function render_confirmTerms() {
  const d = AppState.reservationDraft;
  if (!d) return emptyState("event_busy", "No hay una reserva en curso", "Comienza una nueva reserva desde el inventario.", "Ir al inventario", `data-action="goRoute" data-route="inventory"`);
  const c = costBreakdown(d);
  return `
  ${pageHeader("Confirmar Alquiler")}
  ${stepTrack("confirm")}
  <div class="screen-pad" style="padding-top:0;">
    <div class="card row-between">
      <span class="text-body" style="font-weight:600;">${d.vehicle.nombre}</span>
      <span class="text-h3" style="font-size:16px;">${formatUSD(c.total)}</span>
    </div>

    <div class="section-title">Términos y condiciones</div>
    <div class="card" style="max-height:160px;overflow-y:auto;">
      <p class="text-secondary" style="margin:0;">Al confirmar este alquiler, aceptas las condiciones de uso del vehículo eléctrico, incluyendo la responsabilidad por daños no cubiertos por el seguro básico, el compromiso de devolución en la fecha y ciudad pactadas, y la política de cargos por kilometraje excedente. El contrato digital estará disponible en tu cuenta una vez confirmado el pago.</p>
    </div>

    <button class="row w-full" style="background:none;border:none;margin-top:16px;padding:0;text-align:left;" data-action="toggleTerms">
      <span id="terms-check" class="material-symbols-outlined" style="color:var(--color-neutral);">check_box_outline_blank</span>
      <span class="text-body">He leído y acepto los términos y condiciones</span>
    </button>

    <button class="btn btn-primary" style="margin-top:24px;" id="confirm-btn" data-action="confirmRental">Confirmar Alquiler</button>
  </div>`;
}

Router.register("confirm-terms", { render: render_confirmTerms });

let termsAccepted = false;
Actions.toggleTerms = () => {
  termsAccepted = !termsAccepted;
  const icon = document.getElementById("terms-check");
  icon.textContent = termsAccepted ? "check_box" : "check_box_outline_blank";
  icon.style.color = termsAccepted ? "var(--color-secondary)" : "var(--color-neutral)";
};

Actions.confirmRental = (btn) => {
  if (!termsAccepted) {
    showToast("Debes aceptar los términos y condiciones", "warning");
    return;
  }
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> Procesando pago…`;
  simulate(() => {
    AppState.lastConfirmationNumber = uid("EC-");
    const d = AppState.reservationDraft;
    ACTIVE_RENTAL.vehicleId = d.vehicle.id;
    ACTIVE_RENTAL.vehiculo = d.vehicle.nombre;
    ACTIVE_RENTAL.fechaInicio = d.inicio;
    ACTIVE_RENTAL.fechaFin = d.fin;
    ACTIVE_RENTAL.ciudad = d.ciudad;
    ACTIVE_RENTAL.estadoVehiculo = "Bloqueado";
    ACTIVE_RENTAL.vigente = true;
    ACTIVE_RENTAL.deudaPendiente = false;
    termsAccepted = false;
    Router.navigate("confirm-success");
  }, 1400);
};

function render_confirmSuccess() {
  const d = AppState.reservationDraft;
  if (!d) return emptyState("task_alt", "No hay una confirmación reciente", "Realiza un alquiler para ver tu confirmación aquí.", "Ir al inventario", `data-action="goRoute" data-route="inventory"`);
  const c = costBreakdown(d);
  return `
  <div class="screen-pad-noNav" style="padding-top:60px;">
    <div class="success-check"><span class="material-symbols-outlined">task_alt</span></div>
    <h2 class="text-h2 text-center" style="margin-top:16px;">¡Alquiler confirmado!</h2>
    <p class="text-secondary text-center">Número de confirmación</p>
    <p class="text-h1 text-center" style="letter-spacing:1px;">${AppState.lastConfirmationNumber}</p>

    <div class="card stack" style="margin-top:16px;">
      <div class="row-between text-body"><span>Vehículo</span><span style="font-weight:600;">${d.vehicle.nombre}</span></div>
      <div class="row-between text-body"><span>Fechas</span><span style="font-weight:600;">${d.inicio} - ${d.fin}</span></div>
      <div class="row-between text-body"><span>Total pagado</span><span style="font-weight:600;">${formatUSD(c.total)}</span></div>
    </div>

    <button class="btn btn-secondary" style="margin-top:16px;" data-action="viewContract"><i class="fa-solid fa-file-contract"></i>&nbsp; Ver contrato digital</button>
    <button class="btn btn-primary" style="margin-top:12px;" data-action="finishReservation">Ir al Menú</button>
  </div>`;
}

Router.register("confirm-success", { render: render_confirmSuccess, hideNav: true });

Actions.viewContract = () => showToast("Contrato digital disponible en tu correo y en Estado de Cuenta", "info");

Actions.finishReservation = () => {
  AppState.reservationDraft = null;
  AppState.selectedVehicle = null;
  AppState.selectedPaymentMethod = null;
  Router.stack = [];
  Router.navigate("home", { replace: true });
};
