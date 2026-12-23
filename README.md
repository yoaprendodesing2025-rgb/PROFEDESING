# CinePrivado — Videos privados solo para miembros

Plataforma web donde publicas videos en YouTube (como "No listado") y solo
los usuarios registrados con suscripcion activa pueden verlos. El
administrador asigna a cada usuario de **1 a 12 meses** de acceso.

---

## 1. Como usarlo

### Entrar como administrador

- Correo: `admin@cineprivado.com`
- Contrasena: `admin123`

### Subir tu contenido (videos de YouTube)

1. Entra a [YouTube Studio](https://studio.youtube.com) y sube tu video.
2. En **Visibilidad** elige **"No listado"** (nadie puede encontrarlo por
   busqueda; solo quien tenga el enlace puede verlo).
3. Copia el enlace del video (ej: `https://youtu.be/XXXXXXXXXXX`).
4. En CinePrivado ve al **Panel Admin → Videos**, pega el enlace, ponle
   titulo, categoria y descripcion, y pulsa **"Agregar video"**.
5. El video queda visible solo para los miembros con suscripcion activa.

### Registrar usuarios y asignarles meses

1. Tus usuarios se registran solos en la pagina **Registrarse**.
2. Recien registrados quedan **sin acceso** (pantalla "Suscripcion pendiente").
3. En **Panel Admin → Usuarios y suscripciones** elige los meses
   (**1 a 12**) y pulsa:
   - **Asignar**: crea una suscripcion nueva contando desde hoy.
   - **Extender**: suma meses a la fecha de vencimiento actual.
4. Tambien puedes **bloquear** o **eliminar** cuentas desde la misma tabla.
5. Cuando la suscripcion vence, el usuario deja de ver el catalogo
   automaticamente hasta que la renueves.

### Ver el catalogo (como usuario)

- Entra con tu cuenta: veras el catalogo con buscador y categorias.
- Haz clic en un video para reproducirlo sin salir de la pagina.

---

## 2. Como hacerlo publico (permanente)

La URL de vista previa del entorno de desarrollo es temporal. Para tener una
direccion publica permanente (ej: `cineprivado.vercel.app`), despliega la
aplicacion gratis con **Vercel** (web) + **Neon** (base de datos).

### Paso 1 — Crear la base de datos en Neon (gratis)

1. Crea una cuenta en [neon.tech](https://neon.tech) y un proyecto nuevo.
2. Copia la **connection string** que te muestra (empieza con
   `postgresql://...`).

### Paso 2 — Subir el codigo a GitHub

1. Crea un repositorio en [github.com](https://github.com) y sube este
   proyecto (sin la carpeta `node_modules` ni `.next`).

### Paso 3 — Desplegar en Vercel (gratis)

1. Entra a [vercel.com](https://vercel.com) con tu cuenta de GitHub.
2. Pulsa **Add New → Project** e importa el repositorio.
3. En **Environment Variables** agrega:
   - `DATABASE_URL` = la connection string de Neon
   - `AUTH_SECRET` = una clave larga y aleatoria (ej: 40 caracteres)
4. Pulsa **Deploy**. Vercel te dara una URL publica.

### Paso 4 — Crear las tablas en la base de datos publica

En tu computadora, con el proyecto descargado:

```bash
npm install
# Define las variables (en .env o exportandolas en la terminal)
DATABASE_URL="tu-connection-string-de-neon" npx drizzle-kit push
```

### Paso 5 — Crear tu administrador y videos de ejemplo

```bash
DATABASE_URL="tu-connection-string-de-neon" \
ADMIN_EMAIL="tu-correo@ejemplo.com" \
ADMIN_PASSWORD="tu-contrasena-segura" \
node scripts/seed.mjs
```

> **Importante:** usa tu propio correo y una contrasena segura para el
> administrador, y un `AUTH_SECRET` aleatorio. Nunca compartas esas claves.

### Paso 6 — Listo

Entra a tu URL publica con tu correo de administrador, agrega tus videos de
YouTube y asigna meses a tus usuarios. Tu dominio sera algo como
`tu-proyecto.vercel.app` (puedes cambiarlo en Vercel → Settings → Domains).

---

## 3. Desarrollo local

```bash
npm install
npm run dev        # http://localhost:3000
```

Variables necesarias (ver `.env.example`): `DATABASE_URL` y `AUTH_SECRET`.

## 4. Comandos utiles

```bash
npx drizzle-kit push   # aplicar cambios del esquema a la BD
node scripts/seed.mjs  # crear admin + videos de ejemplo
npm run build          # compilacion de produccion
```
