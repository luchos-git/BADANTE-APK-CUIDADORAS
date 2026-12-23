# Lo que necesita el servidor para los fichajes

Explicación del archivo: qué espera esta app del backend (carpeta `badante-admin/backend`). Está hecho y probado en la PC; falta publicarlo en Render.

1. **Tabla `fichajes`**: `id` (CHAR 36, clave), `id_cuidador`, `id_guardia`, `tipo` (entrada/salida), `momento` (hora del celular), `recibido` (hora del servidor), `ubicacion`, `latitud`, `longitud`, `precision_m`, `simulada`. Única por `id_guardia` + `tipo`.
2. **`POST /api/cuidadora/v1/fichajes`** (con llave y consentimiento):

   ```json
   { "id": "uuid", "id_guardia": "uuid", "tipo": "entrada", "momento": 1798200000000,
     "ubicacion": "ok", "latitud": -34.6, "longitud": -58.4, "precision_m": 12, "simulada": false }
   ```

   - `ubicacion`: `ok`, `sin-permiso`, `apagada` o `sin-senial` (en las tres últimas, latitud y longitud van en null).
   - La guardia tiene que ser de esa cuidadora.
   - Si el mismo `id` llega dos veces, responder 200 y no duplicar.
   - 400, 409 y 422 quieren decir "no lo acepto": la app lo muestra como rechazado y no reintenta. Con cualquier otro error reintenta.
   - `recibido` sirve para ver si la hora del celular estaba cambiada.
3. **`GET /yo`** tiene que sumar `"funciones": ["fichajes"]`. Es la señal para que la app empiece a mandarlos. Sin eso no llama a la ruta (cinco pedidos a una ruta que no existe bloquean la cuenta).
4. **`GET /guardias`** conviene que sume `entrada_real` y `salida_real`, para que quien reinstala a mitad de la guardia no tenga que marcar de nuevo.
5. **Aviso de privacidad**: agregar la ubicación (qué se toma, cuándo, para qué y cuánto tiempo se guarda) y subir la versión, así cada cuidadora lo acepta de nuevo.
