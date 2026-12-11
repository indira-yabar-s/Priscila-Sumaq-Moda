# EVORA: cómo correrla y publicarla

Tienda de ropa americana de piezas únicas. Hecha a partir de AVREN, con cambios grandes:

- **Prendas únicas**: ya no hay colores ni stock. Cada prenda está *Disponible*, *Apartada* o *Vendida*.
- **Apartar 30 minutos**: al confirmar la bolsa se crea el pedido y las prendas quedan apartadas. Si no paga a tiempo, vuelven solas a la tienda (revisión cada minuto).
- **Nuevo ingreso**: lotes con fecha. Las prendas de un ingreso futuro no se ven hasta esa hora; la tienda muestra la cuenta regresiva.
- **Descubrir**: una prenda a pantalla completa, deslizando como en TikTok.
- **En vivo**: desde el panel prendes el live, eliges qué prendas se muestran y la tienda pone el aviso "Estamos en vivo".
- **Entregas**: recojo en el puesto (gratis), delivery en Lima por zonas (gratis desde S/ 150, editable), provincia con pago del envío en destino.
- **Vistas reales** ("Vista 12 veces hoy", solo desde 5) y **métrica de apartados** en el panel (cuántos terminan en compra y qué prendas apartan pero no compran).
- **Cuenta opcional** con favoritos (sin cuenta, los favoritos se guardan en el celular).
- **Carga rápida desde el celular**: fotos (se comprimen solas), categoría, talla, precio, "Guardar y cargar otra".
- Las fotos se guardan dentro de PostgreSQL (funciona en Railway sin configurar nada más).

## 1. Correr en tu computadora

### Backend (`Backend/BackendEVORA`)
1. En pgAdmin crea la base de datos **evora**.
2. Copia `src/main/resources/application-local.properties.example` como `application-local.properties` y pon tu clave de PostgreSQL. (Ya te lo dejé creado con tu clave; ese archivo no se sube a GitHub.)
3. Abre la carpeta en IntelliJ (JDK 21 igual que AVREN) y ejecuta `EvoraApplication`.
4. Al arrancar crea: el admin, las categorías (Vestidos, Blusas, Bodies), las zonas de Lima y las 17 prendas reales de Priscila Sumaq Moda (borra las de ejemplo si existían). Es seguro repetirlo.

Admin inicial: `admin@evora.pe` con la clave definida en `app.admin.password` (application-local.properties en local, variable `ADMIN_PASSWORD` en producción).

### Frontend (`Fronted/EVORA-APP`)
```
npm install
npm run dev
```
Abre http://localhost:5173. El panel está en http://localhost:5173/admin.

## 2. Cosas que debes completar
- `src/config/store.ts` (frontend): dirección y número de puesto, horario, WhatsApp, TikTok, Instagram, nombre y RUC para el Libro de Reclamaciones, foto del puesto.
- Números de Yape/Plin y cuenta bancaria: variables del backend (`YAPE_NUMBER`, `PLIN_NUMBER`, `ACCOUNT_HOLDER`, `BANK_NAME`, `BANK_ACCOUNT`, `BANK_CCI`).
- Las prendas reales y sus fotos vienen en el código (`RealCatalog.java` y `Fronted/EVORA-APP/public/prendas/`). `CATALOG_SEED_ENABLED=false` desactiva esa carga automática.

## 3. Publicar en Railway
1. Sube el proyecto a GitHub (dos carpetas: backend y frontend; puede ser un solo repositorio).
2. En Railway: **New Project → Deploy PostgreSQL**.
3. **New → GitHub Repo** → elige el repo → en *Settings* pon *Root Directory* = la carpeta del backend. Railway usa el `Dockerfile`.
4. Variables del backend:
   - `DB_URL` = `jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}`
   - `DB_USERNAME` = `${{Postgres.PGUSER}}`
   - `DB_PASSWORD` = `${{Postgres.PGPASSWORD}}`
   - `JWT_SECRET` = una clave larga al azar (mínimo 32 caracteres)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`
   - `YAPE_NUMBER`, `PLIN_NUMBER`, `ACCOUNT_HOLDER`, `BANK_NAME`, `BANK_ACCOUNT`, `BANK_CCI`
   - `CORS_ORIGINS` = la dirección del frontend (la pones cuando la tengas, paso 6)
   - `CATALOG_SEED_ENABLED` = `true` (por defecto; carga las 17 prendas reales y borra las de ejemplo)
5. En *Settings → Networking* genera un dominio para el backend (ej. `evora-api.up.railway.app`).
6. **New → GitHub Repo** otra vez, *Root Directory* = carpeta del frontend. Variable: `VITE_API_URL` = `https://evora-api.up.railway.app/api`. Railway ejecuta `npm run build` y luego `npm start`. Genera su dominio y ponlo en `CORS_ORIGINS` del backend.

Alternativa gratis para el frontend: Cloudflare Pages (build `npm run build`, carpeta `dist`, misma variable `VITE_API_URL`). El archivo `public/_redirects` ya está listo para que las rutas no den 404.

## 4. Pendiente para después
- Pasarela de tarjeta (el código ya tiene el método `CARD`, apagado con `CARD_ENABLED=false`).
- Pasar las fotos a Cloudflare R2 si la base de datos crece mucho.
- Avisos automáticos por WhatsApp.
