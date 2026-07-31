/* =========================================================
   CENTRO DE COBROS — Consultar Cobros Pendientes (8.1) y Realizar Pago (8.2)
   ========================================================= */

function render_paymentsCenter() {
  if (!AppState.paymentsCenterAuth) {
    return `
    ${pageHeader("Centro de Cobros")}
    <div class="screen-pad">
      <div class="card text-center" style="padding:32px 20px;">
        <span class="material-symbols-outlined" style="font-size:44px;color:var(--color-secondary);">encrypted</span>
        <h3 class="text-h3" style="margin:10px 0 4px;">Verificación de seguridad</h3>
        <p class="text-secondary">Autentícate con tu PIN o huella para ver tus cobros pendientes.</p>
        <button class="btn btn-primary" style="margin-top:16px;" data-action="authPaymentsCenter">Autenticar con PIN / Biometría</button>
      </div>
    </div>`;
  }

  const charges = PENDING_CHARGES;
  return `
  ${pageHeader("Centro de Cobros")}
  <div class="screen-pad">
    ${charges.length === 0
      ? emptyState("task_alt", "No tienes cobros pendientes", "Estás al día con tus pagos.", null, "")
      : `
      <p class="text-secondary">Cobros por vencer</p>
      <div class="stack">
        ${charges.map(c => `
          <button class="list-item w-full" style="border:none;text-align:left;" data-action="openCharge" data-id="${c.id}">
            <div class="icon-circle"><i class="fa-solid fa-file-invoice"></i></div>
            <div class="content">
              <div class="title-row"><span class="title">${c.desc}</span><span class="amount negative">${formatUSD(c.monto)}</span></div>
              <div class="text-caption">Vence ${c.fecha} · <span class="badge badge-warning" style="text-transform:none;">${c.estado}</span></div>
            </div>
          </button>
        `).join("")}
      </div>`}
  </div>`;
}
Router.register("payments-center", { render: render_paymentsCenter });

Actions.authPaymentsCenter = (btn) => {
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;
  simulate(() => {
    const ok = Math.random() > 0.1;
    if (!ok) {
      showToast("Autenticación fallida. Intenta nuevamente", "error");
      btn.disabled = false;
      btn.innerHTML = original;
      return;
    }
    AppState.paymentsCenterAuth = true;
    Router.navigate("payments-center", { replace: true });
  }, 1000);
};

function render_chargeDetail(id) {
  const c = PENDING_CHARGES.find(x => x.id === id);
  if (!c) return emptyState("receipt_long", "Cobro no encontrado", "", null, "");
  return `
  ${pageHeader("Detalle del Cobro", { action: "backToPaymentsCenter" })}
  <div class="screen-pad">
    <div class="card stack">
      <div class="row-between text-body"><span class="text-secondary">Descripción</span><span style="font-weight:700;">${c.desc}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Fecha de vencimiento</span><span style="font-weight:700;">${c.fecha}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Monto</span><span style="font-weight:700;">${formatUSD(c.monto)}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Intereses</span><span style="font-weight:700;">${formatUSD(c.intereses)}</span></div>
    </div>
    <button class="btn btn-primary" style="margin-top:20px;" data-action="payCharge" data-id="${c.id}">Pagar</button>
    <button class="btn btn-tertiary" data-action="backToPaymentsCenter">Volver al listado</button>
  </div>`;
}
Router.register("charge-detail", { render: (p) => render_chargeDetail(p) });

Actions.openCharge = (el) => Router.navigate("charge-detail", { params: el.dataset.id });
Actions.backToPaymentsCenter = () => Router.navigate("payments-center", { replace: true });

/* ---------- 8.2 Realizar Pago ---------- */

function render_payCharge(id) {
  const c = PENDING_CHARGES.find(x => x.id === id);
  if (!c) return emptyState("receipt_long", "Cobro no encontrado", "", null, "");
  return `
  ${pageHeader("Realizar Pago")}
  <div class="screen-pad">
    <div class="card">
      <div class="row-between"><span class="text-secondary">Cobro</span><span style="font-weight:700;">${c.desc}</span></div>
      <div class="row-between" style="margin-top:6px;"><span class="text-secondary">Monto + intereses</span><span class="text-h3" style="font-size:16px;">${formatUSD(c.monto + c.intereses)}</span></div>
    </div>

    <div class="section-title">Método de pago</div>
    <div class="stack" id="charge-pay-options">
      ${["Tarjeta de crédito", "Tarjeta de débito", "Pago móvil", "Transferencia"].map(opt => `
        <button class="card row-between w-full" style="text-align:left;border:${AppState.chargePayMethod === opt ? "2px solid var(--color-secondary)" : "1px solid rgba(1,25,54,0.03)"};" data-action="selectChargeMethod" data-opt="${opt}">
          <span class="text-body" style="font-weight:600;">${opt}</span>
          ${AppState.chargePayMethod === opt ? `<i class="fa-solid fa-circle-check" style="color:var(--color-success);"></i>` : `<i class="fa-regular fa-circle" style="color:var(--color-neutral);"></i>`}
        </button>
      `).join("")}
    </div>

    <div id="charge-pay-form"></div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="processChargePayment" data-id="${id}">Confirmar</button>
  </div>`;
}
Router.register("pay-charge", { render: (p) => render_payCharge(p) });

Actions.payCharge = (el) => {
  AppState.currentChargeId = el.dataset.id;
  Router.navigate("pay-charge", { params: el.dataset.id });
};

Actions.selectChargeMethod = (el) => {
  AppState.chargePayMethod = el.dataset.opt;
  Router.navigate("pay-charge", { replace: true, params: AppState.currentChargeId });
};

Actions.processChargePayment = (btn) => {
  const id = btn.dataset.id;
  if (!AppState.chargePayMethod) { showToast("Selecciona un método de pago", "warning"); return; }

  const dataBox = document.getElementById("charge-pay-form");
  if (!dataBox.dataset.filled) {
    dataBox.dataset.filled = "1";
    dataBox.innerHTML = `
      <div class="card stack" style="margin-top:14px;">
        <div class="field"><label>Datos del método (${AppState.chargePayMethod})</label><input class="input" id="charge-data" placeholder="Ingresa el número o referencia"></div>
      </div>`;
    showToast("Ingresa los datos de tu método de pago", "info");
    return;
  }

  const dataVal = document.getElementById("charge-data").value.trim();
  if (dataVal.length < 4) {
    document.getElementById("charge-data").classList.add("error");
    showToast("Datos inválidos. Verifica la información", "error");
    return;
  }

  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> Procesando…`;
  simulate(() => {
    const success = Math.random() > 0.12;
    if (!success) {
      showToast("Error al procesar el pago. Intenta nuevamente", "error");
      btn.disabled = false;
      btn.innerHTML = original;
      return;
    }
    const idx = PENDING_CHARGES.findIndex(c => c.id === id);
    const paidCharge = PENDING_CHARGES[idx];
    AppState.lastReceipt = {
      numero: uid("RC-"),
      monto: paidCharge.monto + paidCharge.intereses,
      fecha: new Date().toLocaleDateString("es-VE"),
      metodo: AppState.chargePayMethod,
      estado: "Aprobado",
    };
    if (idx > -1) PENDING_CHARGES.splice(idx, 1);
    AppState.chargePayMethod = null;
    dataBox.dataset.filled = "";
    Router.navigate("payment-receipt");
  }, 1300);
};

function render_paymentReceipt() {
  const r = AppState.lastReceipt;
  if (!r) return emptyState("receipt_long", "No hay comprobante disponible", "", null, "");
  return `
  <div class="screen-pad-noNav" style="padding-top:60px;">
    <div class="success-check"><span class="material-symbols-outlined">task_alt</span></div>
    <h2 class="text-h2 text-center" style="margin-top:16px;">Pago realizado exitosamente</h2>
    <div class="card stack" style="margin-top:16px;">
      <div class="row-between text-body"><span class="text-secondary">N° de transacción</span><span style="font-weight:700;">${r.numero}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Monto</span><span style="font-weight:700;">${formatUSD(r.monto)}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Fecha</span><span style="font-weight:700;">${r.fecha}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Método</span><span style="font-weight:700;">${r.metodo}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Estado</span><span class="badge badge-success">${r.estado}</span></div>
    </div>
    <button class="btn btn-secondary" style="margin-top:16px;" data-action="downloadReceipt">Descargar comprobante</button>
    <button class="btn btn-primary" style="margin-top:12px;" data-action="backToPaymentsCenter">Volver al Centro de Cobros</button>
  </div>`;
}
Router.register("payment-receipt", { render: render_paymentReceipt, hideNav: true });
