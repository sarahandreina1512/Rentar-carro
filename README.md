# Easy Car Rental & Leasing — Prototipo de aplicación móvil

Prototipo interactivo de una aplicación móvil para una empresa venezolana de alquiler y leasing de vehículos eléctricos. Desarrollado con HTML5, CSS3 y JavaScript Vanilla, reproduce la experiencia de una aplicación móvil directamente en el navegador.

El proyecto se enfoca en el diseño de interfaces, la navegación entre pantallas y la simulación de los principales flujos de una plataforma de alquiler de vehículos.

> **Alcance:** Este repositorio contiene únicamente el frontend. Los datos son simulados y las operaciones se ejecutan localmente en el navegador. No existe conexión con un backend, una base de datos ni servicios externos de pagos o geolocalización.

## 1. Funcionalidades principales

La aplicación reúne diferentes módulos que representan el recorrido de un cliente dentro de una plataforma de alquiler de vehículos.

### Autenticación y acceso
- Inicio de sesión con credenciales de demostración.
- Validación de campos y mensajes de error.
- Flujo visual de recuperación de contraseña.

### Inventario y alquiler de vehículos
- Consulta del inventario de vehículos.
- Búsqueda por ciudad, categoría y fechas.
- Visualización de información y especificaciones de cada vehículo.
- Flujo de reserva con selección de fechas, información del conductor y método de pago.
- Resumen y confirmación visual del alquiler.

### Gestión de alquileres y vehículos
- Consulta de alquileres activos.
- Simulación de bloqueo y desbloqueo del vehículo.
- Visualización de ubicación y recorrido del vehículo.
- Activación simulada de señales de identificación del vehículo.

### Cuenta y pagos
- Visualización del estado de cuenta.
- Consulta del historial de transacciones.
- Centro de cobros pendientes.
- Simulación de pagos y selección de métodos de pago.

### Atención al cliente
- Reporte de incidencias y asistencia en carretera.
- Registro y seguimiento de quejas y reclamos.
- Consulta del centro de notificaciones y configuración de preferencias.
- Calendario de mantenimiento, confirmación de servicios e historial.

## 2. Cómo ejecutar el proyecto

### Requisitos

- Navegador web moderno (Chrome, Firefox, Edge o Safari).
- Opcional: Python 3 o Node.js para iniciar un servidor local.

No es necesario instalar dependencias ni utilizar un gestor de paquetes.

### Clonar el repositorio

```bash
git clone https://github.com/sarahandreina1512/Rentar-carro.git
cd Rentar-carro
```

### Opción A: Abrir directamente

Abre el archivo `index.html` en tu navegador.

### Opción B: Servidor local (recomendado)

Con Python:

```bash
python -m http.server 8080
```

O con Node.js:

```bash
npx serve .
```

Abre la siguiente dirección en el navegador:

```text
http://localhost:8080
```

### Credenciales de demostración

| Campo | Valor |
|---|---|
| Correo | `alejandro@easyrental.com` |
| Contraseña | `easy123` |

Estas credenciales son exclusivamente para probar el prototipo. La autenticación se realiza mediante una validación local y no representa un sistema de seguridad real.

### Experiencia móvil

La interfaz está diseñada para reproducir una aplicación móvil. Para obtener la mejor experiencia:

1. Abre las herramientas de desarrollador del navegador.
2. Activa el modo de emulación de dispositivos móviles.
3. Selecciona un ancho aproximado de 375 a 414 píxeles.

## 3. Cómo se construyó

### Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura de la aplicación y punto de entrada |
| CSS3 | Diseño visual, responsive layout y componentes |
| JavaScript Vanilla | Lógica de interacción, navegación y estado |
| Google Fonts — Inter | Tipografía |
| Material Symbols | Iconografía de navegación |
| Font Awesome | Iconos de acciones y elementos de interfaz |

No se utilizaron frameworks frontend ni herramientas de compilación.

### Arquitectura y organización

El proyecto está construido como una Single Page Application (SPA). La navegación entre las distintas pantallas se realiza sin recargar el documento.

```text
Rentar-carro/
├── index.html
├── css/
│   ├── styles.css
│   └── components.css
├── js/
│   ├── data.js
│   ├── router.js
│   ├── app.js
│   ├── auth.js
│   ├── inventory.js
│   ├── rental.js
│   ├── account.js
│   ├── assistance.js
│   ├── vehicle-access.js
│   ├── location.js
│   ├── payments.js
│   ├── complaints.js
│   ├── notifications.js
│   └── maintenance.js
└── images/
```

### Decisiones técnicas

**1. Arquitectura modular**

Cada módulo JavaScript agrupa la lógica y las pantallas de una funcionalidad específica. Esto permite mantener separadas las responsabilidades de autenticación, inventario, alquileres, pagos y soporte.

**2. Navegación SPA**

`router.js` implementa un sistema de rutas en memoria, un historial de navegación y renderizado dinámico de pantallas.

**3. Estado centralizado**

`data.js` contiene los datos de demostración y el objeto `AppState`, que mantiene el estado compartido durante la sesión.

**4. Componentes reutilizables**

Se utilizan funciones para generar elementos comunes de la interfaz, como tarjetas de vehículos, encabezados, estados vacíos y notificaciones visuales.

**5. Simulación de operaciones**

Las operaciones que normalmente dependerían de servicios externos se representan mediante datos locales, retardos con `setTimeout` y respuestas simuladas. Esto permite recorrer flujos exitosos y algunos escenarios de error sin depender de infraestructura externa.

### Diseño de interfaz y experiencia de usuario

El prototipo sigue una guía visual definida para la marca Easy Car Rental & Leasing:

- Tipografía Inter.
- Paleta basada en azul profundo (`#011936`), azul cerúleo (`#083D77`) y carmesí oscuro (`#750D37`).
- Componentes reutilizables para botones, tarjetas, formularios, badges y notificaciones.
- Navegación inferior y menú lateral.
- Adaptación a dimensiones de dispositivos móviles.
- Consideraciones de accesibilidad: contraste AA, áreas táctiles de al menos 44 × 44 px, etiquetas accesibles y respeto a `prefers-reduced-motion`.

## 4. Cómo verificar el proyecto

El repositorio no incluye una suite de pruebas automatizadas. La verificación se realiza mediante pruebas funcionales manuales desde el navegador.

### Lista de verificación

- [ ] Abrir la aplicación y comprobar que carga la pantalla de inicio de sesión.
- [ ] Iniciar sesión con las credenciales de demostración.
- [ ] Intentar iniciar sesión con credenciales incorrectas y comprobar el mensaje de error.
- [ ] Navegar por las secciones principales y comprobar que las pantallas cambian sin recargar el navegador.
- [ ] Filtrar vehículos por ciudad y categoría.
- [ ] Comprobar la validación de fechas de alquiler.
- [ ] Abrir el detalle de un vehículo e iniciar el flujo de reserva.
- [ ] Recorrer las pantallas de cuenta, pagos y estado de cuenta.
- [ ] Probar los módulos de asistencia, quejas y notificaciones.
- [ ] Revisar la visualización en diferentes anchos de pantalla.

### Limitaciones conocidas

- Los datos se almacenan en memoria y se reinician al recargar la página.
- No existe persistencia de usuarios, vehículos, reservas ni transacciones.
- Los pagos, la autenticación biométrica, el bloqueo remoto y la geolocalización son simulaciones.
- La recuperación de contraseña no envía correos electrónicos.
- No hay comunicación con servicios externos ni API REST.

## 5. Objetivo del proyecto

Este proyecto representa un ejercicio de desarrollo frontend centrado en la construcción de una experiencia móvil completa, la organización modular de JavaScript, la reutilización de componentes y el diseño de interfaces orientadas al usuario.

