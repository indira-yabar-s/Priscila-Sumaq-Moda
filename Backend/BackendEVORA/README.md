# EVORA · Backend

Spring Boot 3.5 + PostgreSQL + JWT. Ver `../../GUIA-EVORA.md` para correrlo y publicarlo.

Rutas principales:
- Tienda: `GET /api/products`, `/api/products/discover`, `/api/products/{slug}`, `POST /api/products/{slug}/view`,
  `GET /api/drops/overview`, `/api/store/info`, `/api/store/live`, `POST /api/orders/quote`, `POST /api/orders`,
  `GET /api/orders/track?code&phone`, `POST /api/orders/{code}/payment`, `/api/me/favorites`.
- Panel (ADMIN): `/api/admin/products`, `/api/admin/media`, `/api/admin/orders`, `/api/admin/drops`,
  `/api/admin/shipping-zones`, `/api/admin/store/settings`, `/api/admin/store/live`, `/api/admin/dashboard`.
