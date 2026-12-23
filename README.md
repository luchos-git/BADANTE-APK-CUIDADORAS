# Badante Cuidadoras

Explicación del archivo: qué es la app, cómo probarla y cómo sacar la APK.

App para las cuidadoras de la agencia. Ven sus guardias y si están pagadas (qué día, por qué medio y quién pagó), y anotan la llegada y la salida («Llegué» / «Me voy») con la ubicación de ese momento. Es un proyecto aparte de **Badante Admin** (la app de las directoras) y usa el mismo servidor. Se reparte como APK privada, sin Play Store.

## Cómo funciona

- **Entra una sola vez.** La directora crea la cuenta (Menú → Cuentas de cuidadoras) y le pasa el código. La cuidadora lo escribe y elige un PIN de 6 números. Borrar el caché no cierra la sesión; si reinstala, el celular ya está registrado y pide solo el PIN.
- **Anda sin internet.** Muestra lo último que bajó. Los fichajes se guardan con su hora real y se mandan de a uno cuando hay conexión.
- **La ubicación se toma solo al tocar «Llegué» o «Me voy».** No hay seguimiento. Si no da el permiso puede anotar igual y queda marcado que falta la ubicación.

## Probarla en la compu

```bash
npm install
npx expo start     # escanear el QR con Expo Go
npm test           # pruebas
```

El `.env` lleva solo la dirección del servidor (ver `.env.example`).

**Ojo:** para Android, Expo Go y la APK son "celulares" distintos. Si entrás con una cuenta desde Expo Go, después la APK va a pedir un código nuevo. Probá con una cuidadora de prueba, no con una cuenta real.

## APK

```bash
eas init                # crea el proyecto en expo.dev; copiá el id en .env como EAS_PROJECT_ID
eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://TU-SERVICIO.onrender.com/api --visibility plaintext
eas env:create --environment preview --name EAS_PROJECT_ID --value TU-ID --visibility plaintext
eas build -p android --profile preview
eas update --channel preview --environment preview --message "Arreglo de ..."   # cada arreglo, sin reinstalar
```

Guardá la firma que crea EAS: si una APK futura se firma con otra, los celulares registrados dejan de reconocerse.

## Seguridad

| Qué | Cómo |
|---|---|
| Sin claves adentro | La APK lleva solo la dirección del servidor. `app.config.js` frena la compilación si aparece una variable con una clave. |
| Sesión | La llave está en el llavero de Android (`expo-secure-store`). El PIN no se guarda. |
| Datos del celular | Base cifrada con SQLCipher (en Expo Go no hay cifrado). Sin copia de seguridad en Google. |
| Capturas | Bloqueadas en toda la app (`expo-screen-capture`): salen en negro. No evita una foto sacada con otro celular. |
| Código | Hermes (el JavaScript va compilado) y R8 (achica y ofusca la parte nativa). Dificulta leerlo, no lo hace imposible: por eso los permisos los decide el servidor. |
| Celular con root | Se avisa a las directoras, no bloquea. |

**Regla importante:** el servidor bloquea la cuenta si se piden direcciones que no existen. Todas las rutas están en `services/api.js`; no agregues una antes de publicarla en Render.

## Falta

1. **Publicar el servidor nuevo en Render** (fichajes y pago de cada guardia: hechos en `badante-admin`, sin subir). Hasta entonces los fichajes quedan en el celular y el estado del pago no se muestra.
2. **Publicar la app de las directoras** (Llegadas, quién pagó y comprobantes), después del servidor.
3. **Texto de bienvenida** (qué hace la app y qué datos junta; está en `backend/services/conector.js`): es un borrador. La agencia lo tiene que hacer revisar antes de usar la app con cuidadoras reales.
4. **Aviso de APK modificada** (`POST /alerta` con `app-modificada`): necesita la firma definitiva de EAS.
5. Más adelante: medicación y signos vitales, grupos, traspasos, y que la cuidadora corrija su teléfono.

## Carpetas

`screens/` pantallas · `components/` piezas y colores · `context/` sesión y datos · `services/` servidor, base cifrada, fichajes, ubicación, permisos · `tests/` pruebas. Los archivos `.web.js` son solo para probar en el navegador.
