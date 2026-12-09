# bloglist-frontend

Frontend de la lista de blogs del curso Full Stack Open (parte 5), hecho con Vite y React.

## Ejercicios

- **5.1** Login con usuario y contraseña; sin sesión solo se ve el formulario.
- **5.2** La sesión se guarda en `localStorage` y sobrevive al refrescar; botón de logout.
- **5.3** Formulario para crear blogs, visible solo con sesión; el token va en el encabezado `Authorization`.
- **5.4** Notificaciones verdes (éxito) y rojas (error) que desaparecen a los 5 segundos.

## Cómo correrlo

El backend ([bloglist-backend](https://github.com/Eyvindiaz/bloglist-backend)) debe estar corriendo en el puerto 3003. Vite redirige `/api` a ese puerto.

```bash
npm install
npm run dev
```

## Pruebas de extremo a extremo (Playwright)

Están en `e2e/`, un proyecto npm aparte. Hay que levantar a mano los dos servidores:

1. Backend en modo test (base `bloglisttest`): `npm run start:test` en `bloglist-backend`
2. Frontend: `npm run dev` en este proyecto (puerto 5173)
3. Pruebas: `cd e2e && npm install && npx playwright test`

Cada prueba vacía la base con `POST /api/testing/reset`, que solo existe en modo test.
