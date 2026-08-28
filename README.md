# 🚗 AutoMarket

![Estado](https://img.shields.io/badge/estado-en%20desarrollo-f0444d)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)

AutoMarket es una plataforma full stack para explorar, seleccionar y cotizar vehículos. Incluye una experiencia pública responsive y un panel administrativo para gestionar el inventario mediante una API REST conectada a MySQL.

Repositorio: [github.com/francog14/AutoMarket](https://github.com/francog14/AutoMarket)

## Funcionalidades

### Experiencia de clientes

- Inicio con vehículos destacados, beneficios y guía del proceso.
- Catálogo con búsqueda, marca, rango de precios, disponibilidad y ordenamiento.
- Tarjetas con precio, año, descripción y stock disponible.
- Selección de vehículos persistente mediante `localStorage`.
- Flujo de cotización guiado en dos pasos.
- Registro e inicio de sesión.
- Interfaz responsive y navegación adaptada a dispositivos móviles.
- Estados de carga, error, contenido vacío y confirmación.

### Administración

- Acceso exclusivo para usuarios con rol `ADMIN` desde el frontend.
- Resumen del inventario y métricas de stock.
- Creación, edición y eliminación de vehículos.
- Búsqueda y filtros dentro del inventario.
- Validación de formularios y mensajes de resultado.

> [!NOTE]
> La confirmación de una cotización actualmente es local y todavía no se almacena en el backend.

## Tecnologías

| Área | Tecnologías |
|---|---|
| Frontend | React 19, Vite 7, React Router, Context API y React Icons |
| Backend | Node.js, Express 5, MySQL2 y CORS |
| Base de datos | MySQL 8 |
| Calidad | ESLint, Jasmine, Karma y Chrome Headless |
| Despliegue | Compatible con Nginx y gestores de procesos como PM2 |

## Arquitectura

```text
AutoMarket/
├── backend/
│   ├── scripts/init-db.js     # Inicialización idempotente de MySQL
│   ├── database.sql           # Esquema, administrador e inventario inicial
│   ├── server.js              # API REST
│   └── .env.example           # Variables requeridas
├── frontend/
│   ├── public/                # Imágenes y favicon
│   ├── src/
│   │   ├── components/        # Navegación, footer y tarjetas
│   │   ├── context/           # Autenticación y selección de vehículos
│   │   ├── pages/             # Páginas públicas y administración
│   │   └── styles/            # Sistema visual responsive
│   └── test/unit/             # Pruebas unitarias
└── README.md
```

## Requisitos

- Node.js 20.19 o superior.
- npm.
- MySQL Server 8.0.
- MySQL Workbench es opcional, pero recomendado para administrar la base de datos.
- Git.

## Instalación local

### 1. Clonar el repositorio

```bash
git clone https://github.com/francog14/AutoMarket.git
cd AutoMarket
```

### 2. Configurar el backend

Instala las dependencias y crea el archivo de variables de entorno:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Configura `backend/.env` con los datos de tu servidor MySQL:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_contraseña_de_mysql
DB_NAME=db_tienda_autos
CORS_ORIGIN=http://localhost:5173
```

`DB_PASSWORD` corresponde a la contraseña de MySQL, no a la contraseña del administrador de AutoMarket.

Inicializa la base de datos:

```powershell
npm.cmd run db:init
```

Este comando crea la base, las tablas, el administrador y el inventario inicial. Se puede ejecutar nuevamente sin duplicar los datos de demostración.

Inicia la API:

```powershell
npm.cmd run dev
```

El backend quedará disponible en `http://localhost:3000`.

Comprueba la conexión en:

```text
http://localhost:3000/api/health
```

La respuesta esperada es:

```json
{
  "status": "ok",
  "database": "connected"
}
```

### 3. Configurar el frontend

Abre otra terminal:

```powershell
cd frontend
npm install
npm.cmd run dev
```

Visita `http://localhost:5173`.

Vite redirige las peticiones `/api` al backend en el puerto `3000` durante el desarrollo.

## Acceso inicial de administración

```text
Correo: admin@automarket.com
Contraseña: admin123
```

> [!WARNING]
> Estas credenciales son solo para desarrollo. Antes de publicar la aplicación se deben cambiar y las contraseñas deben almacenarse cifradas.

## Scripts disponibles

### Backend

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia la API con reinicio automático |
| `npm start` | Inicia la API en modo normal |
| `npm run db:init` | Crea o actualiza la estructura inicial de MySQL |

### Frontend

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia Vite en modo desarrollo |
| `npm run build` | Genera la compilación de producción |
| `npm run preview` | Previsualiza la compilación |
| `npm run lint` | Ejecuta ESLint |
| `npm test` | Ejecuta las pruebas unitarias |

En Windows, si PowerShell bloquea `npm.ps1`, utiliza `npm.cmd` en los comandos anteriores.

## API REST

### Estado

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/health` | Comprueba API y conexión con MySQL |

### Autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| `POST` | `/api/login` | Valida credenciales y devuelve el usuario |
| `POST` | `/api/register` | Registra un usuario con rol `USER` |

### Vehículos

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/autos` | Lista todos los vehículos |
| `GET` | `/api/autos/:id` | Obtiene un vehículo |
| `POST` | `/api/autos` | Crea un vehículo |
| `PUT` | `/api/autos/:id` | Actualiza un vehículo |
| `DELETE` | `/api/autos/:id` | Elimina un vehículo |

## Verificación

Desde `frontend`:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

## Desarrolladores

- [Franco Garay](https://github.com/francog14) — Full Stack Developer
- [Miguel Campos](https://github.com/miguelcamposdasilva) — Full Stack Developer

Proyecto académico desarrollado para Duoc UC.
