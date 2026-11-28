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
| localStorage | Navegador | Persistencia del carrito y de las solicitudes de cuenta |
| Vitest | 5.0.5 | Ejecución de las pruebas unitarias y cobertura |
| Testing Library | 16.3.3 | Renderizado y consulta de componentes en las pruebas |

## Estructura del proyecto

```
EVA2_002D_ACarrasco_VGrinen_BSanhueza/
├── public/
│   └── img/                      Imágenes de productos y proveedores
├── src/
│   ├── componente/               Piezas reutilizables de la interfaz
│   │   ├── Header.jsx
│   │   ├── FiltroCategoria.jsx
│   │   └── TarjetaProducto.jsx
│   ├── page/                     Vistas completas, una por ruta
│   │   ├── Catalogo.jsx
│   │   ├── DetalleProducto.jsx
│   │   ├── Carrito.jsx
│   │   └── Registro.jsx
│   ├── datos/                    Fuente de datos, persistencia y reglas
│   │   ├── productos.js
│   │   ├── carrito.js
│   │   ├── cuentas.js
│   │   ├── regiones.js
│   │   └── validaciones.js
│   ├── App.jsx                   Componente principal y definición de rutas
│   ├── main.jsx                  Punto de entrada
│   └── setupTests.js             Configuración de las pruebas
├── index.html
├── package.json
└── vite.config.js
```

Cada archivo con pruebas tiene su par `.test` en la misma carpeta. Por ejemplo,
`src/datos/carrito.js` se prueba en `src/datos/carrito.test.js`.

## Instalación

Requiere Node.js instalado.

```
git clone https://github.com/AngeCO25/EVA2_002D_ACarrasco_VGrinen_BSanhueza.git
cd EVA2_002D_ACarrasco_VGrinen_BSanhueza
npm install
```

## Ejecución

```
npm run dev
```

La aplicación queda disponible en http://localhost:5173

## Rutas

| Ruta | Vista | Descripción |
|---|---|---|
| `/` | Catalogo.jsx | Catálogo con filtro por categoría |
| `/producto/:codigo` | DetalleProducto.jsx | Detalle del producto seleccionado |
| `/carrito` | Carrito.jsx | Productos elegidos, cantidades y total |
| `/registro` | Registro.jsx | Formulario de postulación de un proveedor |

## Módulos y responsables

| Módulo | Archivos principales | A cargo de |
|---|---|---|
| Catálogo, carrito y componentes | `Catalogo.jsx`, `Carrito.jsx`, `Header.jsx`, `TarjetaProducto.jsx`, `FiltroCategoria.jsx`, `productos.js`, `carrito.js` | Angela Carrasco |
| Registro de proveedor | `Registro.jsx`, `validaciones.js`, `regiones.js`, `cuentas.js` | Vicente Grinen |
| Detalle de producto | `DetalleProducto.jsx` | Benjamín Sanhueza |

## Pruebas unitarias

Ejecutar todas las pruebas:

```
npm test
```

Ejecutar las pruebas una sola vez, sin quedar en modo observación:

```
npx vitest run
```

Ver el informe de cobertura:

```
npx vitest run --coverage
```

El proyecto exige un mínimo de 80% de cobertura en líneas, funciones, ramas y sentencias,
declarado en `vite.config.js`.

| Archivo de prueba | Elemento verificado | Casos |
|---|---|---|
| `carrito.test.js` | Persistencia, tope de stock y cálculo del total | 8 |
| `productos.test.js` | Operaciones CRUD del catálogo | 11 |
| `validaciones.test.js` | Reglas de validación del formulario | 35 |
| `cuentas.test.js` | Registro de cuentas y control de duplicados | 5 |
| `regiones.test.js` | Regiones y comunas asociadas | 3 |
| `TarjetaProducto.test.jsx` | Datos por props y aviso al componente padre | 2 |
| `FiltroCategoria.test.jsx` | Opciones del selector y aviso de cambio | 2 |
| `DetalleProducto.test.jsx` | Parámetro de la ruta, compra y producto sin stock | 6 |
| `Registro.test.jsx` | Formulario completo, comunas y duplicados | 9 |
| **Total** | **9 archivos** | **81** |

Resultado de la última ejecución: 81 pruebas aprobadas, con 99,59% de cobertura en
sentencias, 98,72% en ramas, 100% en funciones y 100% en líneas.

## Documentación

| Documento | Contenido |
|---|---|
| ERS CompraSegura v2.0 | Especificación de requisitos de la versión en React |
| Documento de cobertura de testing | Detalle de las pruebas y análisis del informe de cobertura |
