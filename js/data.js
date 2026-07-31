/* =========================================================
   EASY CAR RENTAL & LEASING — Datos Mock y Utilidades
   ========================================================= */

// ---------- Usuario ----------
const MOCK_USER = {
  nombre: "Alejandro Ríos",
  primerNombre: "Alejandro",
  cedula: "V-18.245.910",
  correo: "alejandro@easyrental.com",
  telefono: "0412-1234567",
  licenciaFoto: false,
  metodosPago: [
    { id: "pm1", tipo: "Visa", ultimos4: "4321", vence: "09/28" }
  ]
};

// ---------- Vehículos ----------
// Cada vehículo puede tener una foto real (campo "imagen") o, si se omite / es null,
// se muestra automáticamente un bloque de color con un ícono (fallback).
// Para agregar una foto: coloca el archivo en /images/vehicles/ y referencia su ruta relativa.
const VEHICLES = [
{
  id: "v5",
  nombre: "Honda Civic",
  categoria: "Sedán",
  ciudad: "Caracas",
  precio: 42,
  rating: 4.9,
  autonomia: 480,
  color: "#083D77",
  icon: "directions_car",
  imagen: "images/carros/Honda_Civic.png",
  especificaciones: ["Autonomía 480 km", "5 puestos", "Asistencia de carril", "Carga rápida"],
},
{
  id: "v6",
  nombre: "Kia K4",
  categoria: "Sedán",
  ciudad: "Caracas",
  precio: 40,
  rating: 4.6,
  autonomia: 450,
  color: "#011936",
  icon: "directions_car",
  imagen: "images/carros/Kia_K4.png",
  especificaciones: ["Autonomía 450 km", "5 puestos", "Pantalla curva", "Conectividad total"],
},
{
  id: "v7",
  nombre: "Nissan Sentra",
  categoria: "Sedán",
  ciudad: "Valencia",
  precio: 38,
  rating: 4.7,
  autonomia: 420,
  color: "#2E7D32",
  icon: "directions_car",
  imagen: "images/carros/Nissan_Sentra.png",
  especificaciones: ["Autonomía 420 km", "5 puestos", "Confort de marcha", "Asistente de frenado"],
},
{
  id: "v8",
  nombre: "Volkswagen Jetta",
  categoria: "Sedán",
  ciudad: "Maracaibo",
  precio: 39,
  rating: 4.5,
  autonomia: 430,
  color: "#750D37",
  icon: "directions_car",
  imagen: "images/carros/volkswagen-jetta.png",
  especificaciones: ["Autonomía 430 km", "5 puestos", "Turbo eficiente", "Asistencia de estacionamiento"],
},
{
  id: "v9",
  nombre: "Honda CR-V",
  categoria: "SUV",
  ciudad: "Caracas",
  precio: 68,
  rating: 4.9,
  autonomia: 520,
  color: "#083D77",
  icon: "airport_shuttle",
  imagen: "images/carros/Honda_CR-V.png",
  especificaciones: ["Autonomía 520 km", "7 puestos", "Espacio interior", "Tracción integral"],
},
{
  id: "v10",
  nombre: "Kia EV9",
  categoria: "SUV",
  ciudad: "Valencia",
  precio: 90,
  rating: 5.0,
  autonomia: 560,
  color: "#011936",
  icon: "airport_shuttle",
  imagen: "images/carros/Kia_EV9.png",
  especificaciones: ["Autonomía 560 km", "7 puestos", "Lujo y espacio", "Tres filas de asientos"],
},
{
  id: "v11",
  nombre: "Tesla Model Y",
  categoria: "SUV",
  ciudad: "Caracas",
  precio: 85,
  rating: 4.9,
  autonomia: 540,
  color: "#750D37",
  icon: "airport_shuttle",
  imagen: "images/carros/Tesla_Model_Y.png",
  especificaciones: ["Autonomía 540 km", "7 puestos", "Tecnología de punta", "Carga super rápida"],
},
{
  id: "v12",
  nombre: "Mazda CX-50",
  categoria: "SUV",
  ciudad: "Maracaibo",
  precio: 72,
  rating: 4.8,
  autonomia: 500,
  color: "#2E7D32",
  icon: "airport_shuttle",
  imagen: "images/carros/Mazda_CX_50.png",
  especificaciones: ["Autonomía 500 km", "5 puestos", "Conducción deportiva", "Interior premium"],
},
{
  id: "v13",
  nombre: "Ford E-Transit",
  categoria: "Furgoneta",
  ciudad: "Caracas",
  precio: 95,
  rating: 4.6,
  autonomia: 320,
  color: "#083D77",
  icon: "local_shipping",
  imagen: "images/carros/Ford_E-Transit.png",
  especificaciones: ["Autonomía 320 km", "Carga 1.800 kg", "Gestión de flotas", "Conectividad total"],
},
{
  id: "v14",
  nombre: "Mercedes eSprinter",
  categoria: "Furgoneta",
  ciudad: "Valencia",
  precio: 110,
  rating: 4.8,
  autonomia: 340,
  color: "#011936",
  icon: "local_shipping",
  imagen: "images/carros/Mercedes-Benz_eSprinter.png",
  especificaciones: ["Autonomía 340 km", "Carga 1.500 kg", "Acabado premium", "Ideal para leasing"],
},
];

// ---------- Alquiler activo ----------
const ACTIVE_RENTAL = {
  id: "r1001",
  vehicleId: "v1",
  vehiculo: "Tesla Model 3",
  fechaInicio: "01/07/2026",
  fechaFin: "05/07/2026",
  ciudad: "Caracas",
  estadoVehiculo: "Desbloqueado", // Desbloqueado | Bloqueado
  vigente: true,
  deudaPendiente: false,
};

// ---------- Estado de cuenta ----------
const ACCOUNT = {
  saldoPendiente: 124.50,
  proximaFecha: "15/07/2026",
  transacciones: [
    { id: "t1", desc: "Alquiler Tesla Model 3 (4 días)", fecha: "01/07/2026", hora: "09:14", monto: -192.00, metodo: "Visa •••• 4321" },
    { id: "t2", desc: "Seguro ampliado", fecha: "01/07/2026", hora: "09:14", monto: -18.00, metodo: "Visa •••• 4321" },
    { id: "t3", desc: "Pago recibido", fecha: "20/06/2026", hora: "14:02", monto: 150.00, metodo: "Transferencia" },
    { id: "t4", desc: "Cargo por mantenimiento preventivo", fecha: "12/06/2026", hora: "11:30", monto: -35.00, metodo: "Pago móvil" },
  ]
};

// ---------- Cobros pendientes (Centro de Cobros) ----------
const PENDING_CHARGES = [
  { id: "c1", desc: "Cuota de leasing - Julio", fecha: "15/07/2026", monto: 124.50, intereses: 0, estado: "Por vencer" },
  { id: "c2", desc: "Cargo por exceso de kilometraje", fecha: "20/07/2026", monto: 22.00, intereses: 0, estado: "Por vencer" },
];

// ---------- Casos de asistencia ----------
let ASSISTANCE_CASE = null; // se crea al reportar incidencia

// ---------- Quejas / Reclamos ----------
const COMPLAINTS = [
  { id: "q1001", tipo: "Facturación", desc: "Cargo duplicado en mi estado de cuenta del mes de junio.", fecha: "18/06/2026", estado: "Cerrado", respuestas: ["Hemos revisado tu caso y confirmamos el reembolso de $18.00, aplicado en tu próximo ciclo de facturación."] },
];

// ---------- Notificaciones ----------
const NOTIFICATIONS = [
  { id: "n1", titulo: "Pago próximo a vencer", contenido: "Tu cuota de leasing de $124.50 vence el 15/07/2026. Evita recargos realizando el pago a tiempo desde el Centro de Cobros.", fecha: "26/07/2026", hora: "08:00", leido: false, modulo: "payments" },
  { id: "n2", titulo: "Mantenimiento programado", contenido: "Tu Tesla Model 3 tiene un servicio de mantenimiento preventivo agendado para el 30/07/2026 a las 10:00 a.m. en el Taller Las Mercedes.", fecha: "25/07/2026", hora: "17:20", leido: false, modulo: "maintenance" },
  { id: "n3", titulo: "Alquiler confirmado", contenido: "Tu alquiler del Tesla Model 3 ha sido confirmado exitosamente. Número de confirmación: EC-88231.", fecha: "01/07/2026", hora: "09:15", leido: true, modulo: "rentals" },
  { id: "n4", titulo: "Bienvenido a Easy", contenido: "Gracias por unirte a Easy Car Rental & Leasing, la primera arrendadora 100% eléctrica de Venezuela.", fecha: "20/06/2026", hora: "10:00", leido: true, modulo: "home" },
];

// ---------- Preferencias de notificaciones ----------
const NOTIFICATION_PREFS = {
  alquiler: true,
  cobros: true,
  seguridad: true,
  mantenimiento: true,
  promocionales: false,
};

// ---------- Mantenimiento ----------
const MAINTENANCE_SERVICES = [
  { id: "m1", tipo: "Mantenimiento preventivo", fecha: "30/07/2026", hora: "10:00 a.m.", taller: "Taller Las Mercedes, Caracas", costo: 0, confirmado: false },
  { id: "m2", tipo: "Rotación de neumáticos", fecha: "20/08/2026", hora: "02:00 p.m.", taller: "Taller Valencia Norte", costo: 15, confirmado: false },
];

const MAINTENANCE_HISTORY = [
  { fecha: "12/04/2026", tipo: "Revisión de batería", taller: "Taller Las Mercedes, Caracas", costo: 0 },
  { fecha: "02/01/2026", tipo: "Cambio de pastillas de freno", taller: "Taller Las Mercedes, Caracas", costo: 45 },
];

// ---------- Estado global de la aplicación (in-memory) ----------
const AppState = {
  isLoggedIn: false,
  currentUser: null,
  searchResults: null,
  searchParams: null,
  selectedVehicle: null,
  reservationDraft: null,
  driverInfoConfirmed: false,
  selectedPaymentMethod: null,
  lastConfirmationNumber: null,
  history: [],
};

// ---------- Utilidades ----------
function formatUSD(n) {
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toFixed(2)}`;
}

function uid(prefix) {
  return prefix + Math.floor(1000 + Math.random() * 9000);
}

function showToast(message, type = "info", duration = 2200) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  const icons = { success: "fa-circle-check", error: "fa-circle-exclamation", warning: "fa-triangle-exclamation", info: "fa-circle-info" };
  el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity 0.3s, transform 0.3s";
    el.style.opacity = "0";
    el.style.transform = "translateY(-8px)";
    setTimeout(() => el.remove(), 300);
  }, duration);
}

// Simula un delay de red / procesamiento
function simulate(callback, ms = 900) {
  setTimeout(callback, ms);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
