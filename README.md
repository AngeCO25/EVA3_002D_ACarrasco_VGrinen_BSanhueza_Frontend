# CompraSegura - Evaluación Parcial 3 - FRONTEND

Portal de abastecimiento que conecta a una empresa con sus proveedores. Esta entrega
corresponde a la migración del proyecto desde HTML, CSS y JavaScript hacia React.

**Asignatura:** Desarrollo Fullstack II (DSY1104)
**Sección:** 002D

## Integrantes

| Nombre | Usuario GitHub | Rol en el equipo |
|---|---|---|
| Angela Carrasco | AngeCO25 | Líder de equipo |
| Vicente Grinen | vicentegrinen | Desarrollo |
| Benjamín Sanhueza | benjamin-sz | Desarrollo |

## Qué hace la aplicación

CompraSegura es una plataforma de compras para empresas que se abastecen de materiales
de construcción, herramientas, pinturas, materiales eléctricos y artículos de ferretería.

- Revisar el catálogo de productos y filtrarlo por categoría
- Ver el detalle de un producto con su proveedor, precio y stock disponible
- Agregar productos al carrito, modificar cantidades y calcular el total
- Conservar el carrito en el navegador aunque se recargue la página
- Registrar una empresa proveedora mediante un formulario con validaciones

En la Evaluación Parcial 1 el proyecto se construyó con HTML, CSS y JavaScript. En esta
entrega se reconstruye con React, incorporando navegación entre vistas, diseño responsivo
con Bootstrap y pruebas unitarias automatizadas.

## Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| React | 19.1.1 | Construcción de la interfaz por componentes |
| Vite | 7.1.6 | Creación del proyecto y servidor de desarrollo |
| React Router | 7.18.4 | Navegación entre vistas y lectura de parámetros de la URL |
| React Bootstrap | 2.10.10 | Componentes visuales y diseño responsivo |
| localStorage | Navegador | Guarda al usuario que inicio sesion (el carrito, los productos y los registros viven en el backend) |
| Vitest | 5.0.5 | Ejecución de las pruebas unitarias y cobertura |
| Testing Library | 16.3.3 | Renderizado y consulta de componentes en las pruebas |

## Conexión con el gateway

El front **solo habla con el gateway** (puerto 8080), que reenvía a la API (puerto interno 8081).
El cliente HTTP está en `src/datos/api.js`.

- **Sesión:** `POST /api/auth/login` devuelve los datos del usuario (con su `id`). El front los guarda en
  `localStorage` y envía el `id` en la cabecera `X-Usuario-Id` en cada petición (no hay JWT).
- **Desarrollo:** Vite reenvía `/api` a `http://localhost:8080` (gateway). Para otro destino:
  `API_PROXY=http://IP:8080 npm run dev`.
- **Producción:** `VITE_API_URL=http://IP_O_DOMINIO_DEL_GATEWAY:8080/api npm run build`, y agregar el origen del
  front a `CORS_ALLOWED_ORIGINS` del gateway.
- Vistas: `/login`, `/registro` (proveedor, `POST /api/auth/registro-proveedor`), `/carrito` (requiere sesión) y
  `/administracion` (solo administrador; CRUD de productos).
- Las pruebas que usan la API mockean `src/datos/api.js` con `vi.mock`.
