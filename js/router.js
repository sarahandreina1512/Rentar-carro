/* =========================================================
   EASY CAR RENTAL & LEASING — Router SPA
   ========================================================= */

const Router = {
  routes: {},          // path -> { render, navKey, hideNav }
  currentPath: null,
  stack: [],           // navigation history stack for "back"

  register(path, config) {
    this.routes[path] = config;
  },

  navigate(path, opts = {}) {
    const { replace = false, params = null } = opts;
    if (!replace && this.currentPath) this.stack.push(this.currentPath);
    this._render(path, params);
  },

  back(fallback = "home") {
    const prev = this.stack.pop();
    this._render(prev || fallback, null);
  },

  _render(path, params) {
    const config = this.routes[path];
    const screenEl = document.getElementById("screen");
    if (!config) {
      screenEl.innerHTML = `<div class="empty-state"><span class="material-symbols-outlined">error</span><h3>Pantalla no encontrada</h3></div>`;
      return;
    }
    this.currentPath = path;
    window.scrollTo(0, 0);

    const menuRoot = document.getElementById("side-menu-root");
    if (menuRoot) menuRoot.innerHTML = "";

    document.body.classList.toggle("hide-nav", !!config.hideNav);

    const html = config.render(params) || "";
    screenEl.innerHTML = html;
    screenEl.classList.remove("screen-enter");
    // force reflow to restart animation
    void screenEl.offsetWidth;
    screenEl.classList.add("screen-enter");
    screenEl.scrollTop = 0;

    this._updateNav(config.navKey);

    if (typeof config.afterRender === "function") {
      config.afterRender(params);
    }
  },

  _updateNav(navKey) {
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.route === navKey);
    });
  }
};

// Delegación global de eventos data-nav (navegación programática desde HTML)
document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-go]");
  if (navBtn) {
    Router.navigate(navBtn.dataset.go);
  }
  const backBtn = e.target.closest("[data-back]");
  if (backBtn) {
    Router.back(backBtn.dataset.backFallback || "home");
  }
});
