/* =========================================================
   AUTENTICACIÓN — Iniciar Sesión (1.1) y Recuperar Contraseña (1.2)
   ========================================================= */

window.Actions = window.Actions || {};

function render_login() {
  return `
  <div class="screen-pad-noNav" style="min-height:100%; display:flex; flex-direction:column; justify-content:center;">
    <div class="text-center" style="margin-bottom:36px;">
      <div style="width:76px;height:76px;border-radius:22px;background:linear-gradient(135deg,var(--color-primary),var(--color-secondary));display:flex;align-items:center;justify-content:center;margin:0 auto 16px;box-shadow:0 10px 24px rgba(1,25,54,0.3);">
        <span class="material-symbols-outlined" style="font-size:38px;color:#fff;">electric_car</span>
      </div>
      <div class="text-display">Easy</div>
      <div class="text-secondary">Car Rental &amp; Leasing</div>
    </div>

    <div class="stack">
      <div class="field">
        <label for="login-email">Correo electrónico</label>
        <input class="input" id="login-email" type="email" placeholder="tucorreo@ejemplo.com" autocomplete="email">
      </div>
      <div class="field">
        <label for="login-pass">Contraseña</label>
        <input class="input" id="login-pass" type="password" placeholder="••••••••" autocomplete="current-password">
      </div>
      <div id="login-error"></div>
      <div style="text-align:right;margin-top:-6px;">
        <a href="#" class="text-link" style="font-size:12px;" data-action="goForgotPassword">¿Olvidaste tu contraseña?</a>
      </div>
      <button class="btn btn-primary" id="login-btn" data-action="doLogin" style="margin-top:8px;">Iniciar Sesión</button>
      <p class="text-caption text-center" style="margin-top:10px;">Demo: alejandro@easyrental.com / easy123</p>
    </div>
  </div>`;
}

function render_forgotPassword() {
  return `
  <div class="page-header">
    <button class="back-btn" data-action="backToLogin" aria-label="Volver"><i class="fa-solid fa-arrow-left"></i></button>
    <h1 class="text-h1">Recuperar Contraseña</h1>
  </div>
  <div class="screen-pad-noNav">
    <p class="text-secondary" style="margin-bottom:20px;">Ingresa tu correo registrado y te enviaremos un enlace para restablecer tu contraseña.</p>
    <div class="stack">
      <div class="field">
        <label for="reset-email">Correo electrónico</label>
        <input class="input" id="reset-email" type="email" placeholder="tucorreo@ejemplo.com">
      </div>
      <button class="btn btn-primary" data-action="sendResetLink">Enviar enlace de restablecimiento</button>
    </div>
  </div>`;
}

function render_forgotPasswordSent() {
  return `
  <div class="screen-pad-noNav center-loading" style="justify-content:flex-start; padding-top:80px;">
    <div class="success-check"><span class="material-symbols-outlined">mark_email_read</span></div>
    <h2 class="text-h2">Revisa tu bandeja de entrada</h2>
    <p class="text-secondary">Hemos enviado un enlace de restablecimiento a tu correo. Sigue las instrucciones para crear una nueva contraseña.</p>
    <button class="btn btn-primary" style="margin-top:20px;" data-action="backToLogin">Volver al Inicio de Sesión</button>
  </div>`;
}

Router.register("login", { render: render_login, hideNav: true });
Router.register("forgot-password", { render: render_forgotPassword, hideNav: true });
Router.register("forgot-password-sent", { render: render_forgotPasswordSent, hideNav: true });

Actions.goForgotPassword = () => Router.navigate("forgot-password");
Actions.backToLogin = () => Router.navigate("login", { replace: true });

Actions.doLogin = (btn) => {
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-pass").value.trim();
  const errorBox = document.getElementById("login-error");
  errorBox.innerHTML = "";

  if (!email || !pass) {
    errorBox.innerHTML = `<p class="error-msg">Completa todos los campos</p>`;
    showToast("Completa todos los campos", "warning");
    return;
  }

  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;

  simulate(() => {
    const valid = email.toLowerCase() === MOCK_USER.correo && pass === "easy123";
    if (!valid) {
      btn.disabled = false;
      btn.innerHTML = original;
      errorBox.innerHTML = `<p class="error-msg">Correo o contraseña incorrectos</p>`;
      showToast("Correo o contraseña incorrectos", "error");
      return;
    }
    AppState.isLoggedIn = true;
    AppState.currentUser = MOCK_USER;
    btn.innerHTML = original;
    btn.disabled = false;
    Router.stack = [];
    Router.navigate("home", { replace: true });
    showToast(`Bienvenido, ${MOCK_USER.primerNombre}`, "success");
  }, 900);
};

Actions.sendResetLink = (btn) => {
  const email = document.getElementById("reset-email").value.trim();
  if (!email) {
    showToast("Ingresa tu correo", "warning");
    return;
  }
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>`;
  simulate(() => {
    btn.disabled = false;
    btn.innerHTML = original;
    Router.navigate("forgot-password-sent");
  }, 900);
};
