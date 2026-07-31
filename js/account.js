/* =========================================================
   ESTADO DE CUENTA — Consultar Estado Financiero (4.1) y Realizar Pago (4.2)
   ========================================================= */

function render_accountStatement() {
  return `
  ${pageHeader("Estado de Cuenta")}
  <div class="screen-pad" style="padding-top:0;">
    <div class="card" style="background:linear-gradient(135deg,var(--color-primary),var(--color-secondary));color:#fff;box-shadow:0 10px 24px rgba(1,25,54,0.3);">
      <div class="text-caption" style="color:rgba(255,255,255,0.75);">Saldo pendiente</div>
      <div class="text-display" style="color:#fff;margin-top:2px;">${formatUSD(ACCOUNT.saldoPendiente)}</div>
      <div class="text-secondary" style="color:rgba(255,255,255,0.8);margin-top:6px;">Próxima fecha de pago: ${ACCOUNT.proximaFecha}</div>
      <button class="btn" style="background:#fff;color:var(--color-secondary);margin-top:14px;" data-action="goRoute" data-route="account-pay">Realizar Pago</button>
    </div>

    <div class="row-between" style="margin-top:24px;">
      <span class="section-title" style="margin:0;">Historial de transacciones</span>
    </div>
    <div class="segmented" style="margin:10px 0 14px;">
      <button class="active" data-action="filterTx" data-range="all">Todas</button>
      <button data-action="filterTx" data-range="30">Últimos 30 días</button>
      <button data-action="filterTx" data-range="90">Últimos 90 días</button>
    </div>

    <div class="stack" id="tx-list">
      ${ACCOUNT.transacciones.map(t => `
        <button class="list-item w-full" style="border:none;text-align:left;" data-action="openTransaction" data-id="${t.id}">
          <div class="icon-circle"><i class="fa-solid ${t.monto < 0 ? "fa-arrow-up" : "fa-arrow-down"}"></i></div>
          <div class="content">
            <div class="title-row"><span class="title">${t.desc}</span><span class="amount ${t.monto < 0 ? "negative" : "positive"}">${formatUSD(t.monto)}</span></div>
            <div class="text-caption">${t.fecha} · ${t.hora}</div>
          </div>
        </button>
      `).join("")}
    </div>
  </div>`;
}

Router.register("account-statement", { render: render_accountStatement, navKey: "account" });

Actions.filterTx = (el) => {
  document.querySelectorAll(".segmented button").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
  showToast("Historial filtrado", "info", 1200);
};

function render_transactionDetail(id) {
  const t = ACCOUNT.transacciones.find(x => x.id === id);
  if (!t) return emptyState("receipt_long", "Transacción no encontrada", "", null, "");
  return `
  ${pageHeader("Detalle de Transacción", { action: "backToStatement" })}
  <div class="screen-pad">
    <div class="card text-center">
      <div class="icon-circle" style="margin:0 auto 10px;width:56px;height:56px;"><i class="fa-solid ${t.monto < 0 ? "fa-arrow-up" : "fa-arrow-down"}" style="font-size:22px;"></i></div>
      <div class="text-h1 ${t.monto < 0 ? "" : ""}" style="color:${t.monto < 0 ? "var(--color-error)" : "var(--color-success)"};">${formatUSD(t.monto)}</div>
      <div class="text-secondary">${t.desc}</div>
    </div>
    <div class="card stack" style="margin-top:16px;">
      <div class="row-between text-body"><span class="text-secondary">Descripción</span><span style="font-weight:600;">${t.desc}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Fecha</span><span style="font-weight:600;">${t.fecha}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Hora</span><span style="font-weight:600;">${t.hora}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Método de pago</span><span style="font-weight:600;">${t.metodo}</span></div>
    </div>
    <div class="card row-between" style="margin-top:16px;">
      <span class="text-body"><i class="fa-solid fa-file-lines"></i>&nbsp; Comprobante digital</span>
      <button class="btn btn-tertiary btn-sm" style="width:auto;" data-action="downloadReceipt">Descargar</button>
    </div>
    <button class="btn btn-secondary" style="margin-top:20px;" data-action="backToStatement">Volver</button>
  </div>`;
}

Router.register("transaction-detail", { render: (p) => render_transactionDetail(p) });

Actions.openTransaction = (el) => Router.navigate("transaction-detail", { params: el.dataset.id });
Actions.backToStatement = () => Router.navigate("account-statement", { replace: true });
Actions.downloadReceipt = () => showToast("Comprobante descargado", "success");

/* ---------- Realizar Pago (4.2) ---------- */

function render_accountPay() {
  const methods = MOCK_USER.metodosPago;
  return `
  ${pageHeader("Realizar Pago", { action: "backToStatement" })}
  <div class="screen-pad">
    <div class="card text-center">
      <div class="text-caption">Saldo pendiente</div>
      <div class="text-h1">${formatUSD(ACCOUNT.saldoPendiente)}</div>
      <div class="text-secondary">Vence el ${ACCOUNT.proximaFecha}</div>
    </div>

    <div class="section-title">Método de pago</div>
    ${methods.length === 0 ? `<div class="empty-state"><span class="material-symbols-outlined">credit_card_off</span><h3>Agrega una tarjeta</h3></div>` : `
      <div class="stack" id="pay-methods">
        ${methods.map(m => `
          <button class="card row-between w-full" style="border:${AppState.accSelectedMethod === m.id ? "2px solid var(--color-secondary)" : "1px solid rgba(1,25,54,0.03)"};text-align:left;" data-action="selectAccPayMethod" data-id="${m.id}">
            <div class="row"><i class="fa-brands fa-cc-visa" style="font-size:22px;color:var(--color-secondary);"></i><span class="text-body" style="font-weight:600;">${m.tipo} •••• ${m.ultimos4}</span></div>
            ${AppState.accSelectedMethod === m.id ? `<i class="fa-solid fa-circle-check" style="color:var(--color-success);"></i>` : `<i class="fa-regular fa-circle" style="color:var(--color-neutral);"></i>`}
          </button>
        `).join("")}
      </div>
    `}
    <button class="btn btn-secondary" style="margin-top:14px;" data-action="showAddCardAccount">+ Agregar tarjeta</button>
    <div id="acc-add-card"></div>

    <button class="btn btn-primary" style="margin-top:24px;" data-action="continueAccPay">Continuar</button>
  </div>`;
}

Router.register("account-pay", { render: render_accountPay });

Actions.selectAccPayMethod = (el) => {
  AppState.accSelectedMethod = el.dataset.id;
  Router.navigate("account-pay", { replace: true });
};

Actions.showAddCardAccount = () => {
  document.getElementById("acc-add-card").innerHTML = `
    <div class="card stack" style="margin-top:14px;">
      <div class="field"><label>Número de tarjeta</label><input class="input" id="acc-card-number" placeholder="0000 0000 0000 0000"></div>
      <div class="row" style="gap:10px;">
        <div class="field grow"><label>Vencimiento</label><input class="input" id="acc-card-exp" placeholder="MM/AA"></div>
        <div class="field grow"><label>CVV</label><input class="input" id="acc-card-cvv" placeholder="123"></div>
      </div>
      <button class="btn btn-primary" data-action="saveAccCard">Guardar tarjeta</button>
    </div>`;
};

Actions.saveAccCard = (btn) => {
  const num = document.getElementById("acc-card-number").value.replace(/\s/g, "");
  const exp = document.getElementById("acc-card-exp").value.trim();
  const cvv = document.getElementById("acc-card-cvv").value.trim();
  if (num.length < 12 || !exp.includes("/") || cvv.length < 3) {
    showToast("Verifica los datos de la tarjeta", "error");
    return;
  }
  simulate(() => {
    const newCard = { id: uid("pm"), tipo: "Visa", ultimos4: num.slice(-4), vence: exp };
    MOCK_USER.metodosPago.push(newCard);
    AppState.accSelectedMethod = newCard.id;
    showToast("Tarjeta agregada", "success");
    Router.navigate("account-pay", { replace: true });
  }, 900);
};

Actions.continueAccPay = () => {
  if (!AppState.accSelectedMethod) {
    showToast("Selecciona un método de pago", "warning");
    return;
  }
  Router.navigate("account-pay-summary");
};

function render_accPaySummary() {
  const method = MOCK_USER.metodosPago.find(m => m.id === AppState.accSelectedMethod);
  return `
  ${pageHeader("Resumen del Pago")}
  <div class="screen-pad">
    <div class="card stack">
      <div class="row-between text-body"><span class="text-secondary">Monto a pagar</span><span style="font-weight:700;">${formatUSD(ACCOUNT.saldoPendiente)}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Método</span><span style="font-weight:700;">${method ? method.tipo + " •••• " + method.ultimos4 : "—"}</span></div>
      <div class="row-between text-body"><span class="text-secondary">Fecha</span><span style="font-weight:700;">${new Date().toLocaleDateString("es-VE")}</span></div>
    </div>
    <button class="btn btn-primary" style="margin-top:24px;" data-action="confirmAccPay">Confirmar Pago</button>
  </div>`;
}
Router.register("account-pay-summary", { render: render_accPaySummary });

Actions.confirmAccPay = (btn) => {
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;
  simulate(() => {
    ACCOUNT.saldoPendiente = 0;
    Router.navigate("account-pay-success");
  }, 1200);
};

function render_accPaySuccess() {
  return `
  <div class="screen-pad-noNav" style="padding-top:70px;">
    <div class="success-check"><span class="material-symbols-outlined">task_alt</span></div>
    <h2 class="text-h2 text-center" style="margin-top:16px;">Pago Exitoso</h2>
    <p class="text-secondary text-center">Tu saldo ha sido actualizado correctamente.</p>
    <div class="card row-between" style="margin-top:16px;">
      <span class="text-secondary">Saldo pendiente actual</span><span class="text-h3">${formatUSD(ACCOUNT.saldoPendiente)}</span>
    </div>
    <button class="btn btn-primary" style="margin-top:24px;" data-action="backToStatement">Continuar</button>
  </div>`;
}
Router.register("account-pay-success", { render: render_accPaySuccess, hideNav: true });
