# NeoVape

Tienda online de vaporizadores hecha con React. Tiene catálogo por categorías, detalle de producto con reseñas, carrito, cuentas de usuario y un checkout que genera el comprobante en PDF. No tiene backend propio el cliente habla directamente con Firebase (Auth + Firestore).

Demo: https://neovape.vercel.app/

## Sobre el proyecto

Este es el proyecto final de la Carrera de Desarrollo Web FrontEnd React de Coderhouse, que cursé entre 2023 y 2024, terminé en octubre de 2024, quedando dentro del Top 10 de la comisión.

La consigna era armar un e-commerce funcional aplicando todo lo visto en la carrera, componentes, hooks, ruteo, contextos, consumo asíncrono de datos y Firebase. Sobre esa base fui agregando cosas que no estaban pedidas y que quise probar por mi cuenta, autenticación real, carrito que persiste al recargar, comprobante en PDF, modo claro/oscuro y sanitización del contenido que viene de la base.

## Por qué lo estoy subiendo ahora

Creé este repositorio en julio de 2026, pero el proyecto es de 2024. Perdí el repositorio y las carpetas originales, así que lo estoy volviendo a subir para tenerlo en mi portfolio, fue el primer proyecto grande con el que arranqué en desarrollo web y me parece importante que esté.

Ya que lo estaba resubiendo, aproveché para revisarlo entero con lo que sé hoy y dejarlo prolijo. Lo más importante que cambié:

- El checkout ahora es transaccional (`runTransaction`), así que valida el stock real antes de vender y no puede quedar en negativo.
- Cada usuario solo puede ver sus propias órdenes.
- Separé el acceso a datos de la interfaz: todas las consultas a Firestore viven en `src/services/`, ningún componente habla con la base directamente.
- Apliqué el patrón contenedor/presentación en las reseñas, igual que ya estaba en el catálogo.
- Saqué código muerto y duplicaciones (el formato de precios y la regla de envío estaban repetidos en varios archivos, ahora están en `src/utils/`).
- Mejoré el responsive y dejé el linter en cero errores.

## Qué hace

- Catálogo con filtro por categoría (Descartable y Recargable).
- Detalle de producto con reseñas de otros usuarios.
- Carrito que sobrevive al recargar la página y revalida el stock contra la base.
- Registro e inicio de sesión, con rutas protegidas.
- Checkout que valida stock, descuenta y genera la orden de forma atómica, más el comprobante en PDF.
- Reseñas con puntuación, para usuarios registrados.
- Modo claro y oscuro.
- Diseño responsive.

## Stack

React 18 con Vite. React Router DOM para el ruteo y Context API para el estado global (carrito y tema). Firebase (Authentication + Firestore) como backend como servicio. Los estilos son CSS3 propio más Bootstrap y React-Bootstrap.

También uso react-hot-toast para las notificaciones, React Helmet Async para el SEO, DOMPurify para sanitizar lo que viene de Firestore, jsPDF para los comprobantes y react-icons. Está deployado en Vercel.

## Cómo correrlo

```bash
git clone https://github.com/AugustoMartinFernandez/NeoVape.git
cd NeoVape
npm install
npm run dev
```

Otros comandos:

```bash
npm run build    # producción
npm run lint     # ESLint
npm run preview  # previsualizar el build
```

## Estructura

```
src/
├── App.jsx              rutas, providers y guard de rutas protegidas
├── main.jsx
├── App.css
├── firebase/
│   └── config.js        inicialización de Firebase (Auth + Firestore)
├── services/            todo el acceso a datos
│   ├── productosService.js
│   ├── resenasService.js
│   ├── ordenesService.js
│   └── contactoService.js
├── context/             estado global
│   ├── CartContext.jsx
│   └── ThemeContext.jsx
├── utils/
│   ├── moneda.js        formato de precios (es-AR / ARS)
│   └── envio.js         regla de envío
└── componentes/         UI y contenedores
```

## Lo que apliqué del curso

De HTML y CSS: HTML semántico, Flexbox, Grid, media queries y Bootstrap.

De JavaScript: objetos, funciones de orden superior (`map`, `filter`), eventos, asincronía y promesas.

De React: componentes funcionales con separación entre contenedores y presentación (`ItemListContainer` / `ItemList` / `Item`, y lo mismo en las reseñas con `ProductReviews` / `ReviewCard` / `ReviewForm`), props, hooks (`useState`, `useEffect` con su función de limpieza, `useContext`), Context API para el carrito y el tema, ruteo con `useParams` y `useNavigate`, renderizado condicional para los estados de carga, error y vacío, formularios controlados, y consumo asíncrono de Firestore.

Cosas que no estaban en el curso y sumé después, code splitting con `React.lazy` y `Suspense`, transacciones de Firestore, SEO con Helmet, sanitización con DOMPurify, persistencia en `localStorage` y generación de PDF en el cliente.

## Certificado

![Certificado de Coderhouse](docs/certificado-coderhouse.png)

Verificación del certificado de la carrera: https://pub.coderhouse.com/legacy-certificates/673832a16f30ad86b6315dc7?lang=es

## Contacto

Augusto Martín Fernández

- LinkedIn: https://www.linkedin.com/in/martinfernandez-dev
- Mail: tinchodeev@gmail.com
