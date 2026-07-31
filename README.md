# Easy Car Rental & Leasing — Frontend Móvil (SPA)

Frontend completo de la aplicación móvil de **Easy Car Rental & Leasing**, la primera arrendadora venezolana de cobertura nacional con flota 100% eléctrica. Este proyecto simula el comportamiento de una app móvil dentro del navegador, usando HTML5, CSS3 y JavaScript Vanilla, sin frameworks ni build tools.

## 🚀 Cómo ejecutar el proyecto

No requiere instalación de dependencias. Existen dos formas de ejecutarlo:

### Opción 1 — Abrir directamente
Haz doble clic en `index.html` (o ábrelo desde el navegador con `Archivo > Abrir`). Todo funciona sin necesidad de un servidor.

### Opción 2 — Servidor local (recomendado)
Desde la carpeta del proyecto:

```bash
# Con Python 3
python3 -m http.server 8080

# o con Node.js
npx serve .
```

Luego visita `http://localhost:8080` en tu navegador. Se recomienda reducir el ancho de la ventana o usar las herramientas de desarrollador en modo dispositivo móvil (375–414px) para la mejor experiencia.

## 📱 Funcionalidades implementadas

1. **Autenticación** — Inicio de sesión y recuperación de contraseña
2. **Inventario** — Búsqueda de vehículos con filtros y detalle de cada unidad
3. **Alquiler** — Configuración de reserva, resumen, datos del conductor, método de pago y confirmación
4. **Estado de Cuenta** — Saldo, historial de transacciones, detalle y pago de saldo pendiente
5. **Asistencia en Carretera** — Reporte de incidencias con geolocalización y seguimiento en tiempo real
6. **Desbloqueo / Bloqueo de Vehículo** — Autenticación biométrica simulada y control remoto
7. **Localización de Vehículo** — Mapa en tiempo real, ruta y activación de señal sonora
8. **Centro de Cobros** — Consulta y pago de cobros pendientes con distintos métodos
9. **Quejas y Reclamos** — Creación de casos con evidencia adjunta y seguimiento
10. **Notificaciones** — Centro de notificaciones y preferencias por categoría
11. **Calendario de Mantenimiento** — Servicios programados, confirmación/reprogramación e historial

### Credenciales de acceso (demo)
- **Correo:** `alejandro@easyrental.com`
- **Contraseña:** `easy123`

## 🗂️ Estructura del proyecto

```
easy-car-rental-frontend/
├── index.html                 # Punto de entrada de la SPA
├── css/
│   ├── styles.css             # Tokens de diseño, tipografía, layout, marco de teléfono
│   └── components.css         # Botones, inputs, tarjetas, badges, modales, toasts, etc.
├── js/
│   ├── data.js                # Datos mock y utilidades compartidas (toast, formato, estado global)
│   ├── router.js              # Sistema de rutas (hash-free, en memoria) y delegación de eventos
│   ├── app.js                 # Shell de la app: navegación inferior, home, cuenta, más
│   ├── auth.js                # Inicio de sesión y recuperación de contraseña
│   ├── inventory.js           # Búsqueda y detalle de vehículos
│   ├── rental.js               # Flujo completo de alquiler (reserva → pago → confirmación)
│   ├── account.js              # Estado de cuenta y pagos de saldo pendiente
│   ├── assistance.js           # Asistencia en carretera
│   ├── vehicle-access.js       # Desbloqueo y bloqueo remoto del vehículo
│   ├── location.js             # Localización, ruta y señal sonora
│   ├── payments.js             # Centro de cobros
│   ├── complaints.js           # Quejas y reclamos
│   ├── notifications.js        # Notificaciones y preferencias
│   └── maintenance.js          # Calendario de mantenimiento
└── images/
    └── logo.svg                # Isotipo de la marca
```

## 🎨 Guía de diseño

El proyecto sigue estrictamente la guía de estilo entregada por la empresa:

- **Tipografía:** Inter (Google Fonts)
- **Iconografía:** Material Symbols (navegación) + Font Awesome (acciones)
- **Paleta:** Azul profundo `#011936`, azul cerúleo `#083D77`, carmesí oscuro `#750D37`, sobre fondo gris verdoso `#E5E9E7`
- **Componentes:** botones, inputs, tarjetas, badges y navegación inferior definidos en `components.css` según especificación (radios, sombras, estados, espaciados múltiplos de 8)
- **Accesibilidad:** contraste AA, áreas táctiles mínimas de 44×44px, `aria-label` en iconos, `prefers-reduced-motion` respetado

## ⚙️ Notas técnicas

- La aplicación funciona como una **SPA en memoria**: la navegación entre las 30 pantallas ocurre sin recargar la página, mediante el módulo `router.js`.
- Todos los datos (usuario, vehículos, transacciones, notificaciones, mantenimientos, etc.) son **mock** y se mantienen en memoria durante la sesión del navegador; al recargar la página el estado se reinicia.
- Los procesos de red (autenticación, pagos, señales de bloqueo/desbloqueo, etc.) se simulan con retardos (`setTimeout`) y, en varios casos, con una probabilidad de error para poder observar los caminos de error descritos en los diagramas de flujo (ej. "No se pudo desbloquear. Intenta nuevamente").
- No se utiliza ningún framework: todo el renderizado se hace generando cadenas HTML y actualizando `innerHTML`, con delegación de eventos mediante atributos `data-action`.

## 📌 Autoría

Documento técnico y frontend desarrollados como entregable del proyecto **Easy Car Rental & Leasing — Aplicación Móvil**.
