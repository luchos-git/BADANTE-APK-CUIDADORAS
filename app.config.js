// explicación del archivo: configuración de Expo que se arma con las variables de entorno (la base es app.json).
//   - EXPO_PUBLIC_API_URL: dirección del backend.
//   - EAS_PROJECT_ID:      id del proyecto en expo.dev. Activa las actualizaciones por internet.
//   - APP_PACKAGE:         nombre del paquete Android (por defecto com.badante.cuidadoras).
// También frena la compilación si alguien puso una clave: en la APK de las cuidadoras no puede ir ninguna.
try {
  // eslint-disable-next-line global-require
  require('@expo/env').loadProjectEnv(__dirname, { silent: true });
} catch {
  // sin @expo/env se usan solo las variables del sistema
}

const PROHIBIDAS = /CLAVE|PASSWORD|SECRET|TOKEN|MYSQL|DB_/i;

module.exports = ({ config }) => {
  const conClave = Object.keys(process.env).filter((v) => v.startsWith('EXPO_PUBLIC_') && PROHIBIDAS.test(v));
  if (conClave.length) throw new Error(`La app de cuidadoras no puede llevar claves adentro. Sacá del .env (o de EAS): ${conClave.join(', ')}`);
  // En la compilación de la APK la dirección tiene que estar y ser segura.
  if (process.env.EAS_BUILD && !/^https:\/\//.test(process.env.EXPO_PUBLIC_API_URL || '')) {
    throw new Error('Falta EXPO_PUBLIC_API_URL (con https://) en las variables de EAS');
  }
  const proyecto = process.env.EAS_PROJECT_ID || '';
  const paquete = process.env.APP_PACKAGE || config.android?.package;
  return {
    ...config,
    // Las actualizaciones por internet solo llegan a las APK con la misma versión de app.json.
    runtimeVersion: { policy: 'appVersion' },
    updates: proyecto
      ? { url: `https://u.expo.dev/${proyecto}`, enabled: true, checkAutomatically: 'ON_LOAD', fallbackToCacheTimeout: 0 }
      : { enabled: false },
    android: { ...config.android, package: paquete },
    ios: { ...config.ios, bundleIdentifier: paquete },
    extra: { ...(config.extra || {}), ...(proyecto ? { eas: { projectId: proyecto } } : {}) },
    ...(process.env.EXPO_OWNER ? { owner: process.env.EXPO_OWNER } : {})
  };
};
