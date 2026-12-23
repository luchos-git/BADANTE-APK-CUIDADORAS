// explicación del archivo: llamadas al servidor (rutas /cuidadora/v1). Siempre con tiempo límite, porque Render puede estar "dormido".
// La app NO lleva ninguna clave adentro: cada pedido usa la llave que el servidor le dio a esta cuidadora al entrar.
// OJO: el servidor bloquea la cuenta si se piden direcciones que no existen. Por eso acá están TODAS las rutas que usa la
// app y no se arma ninguna en otro lado; una ruta nueva se agrega recién cuando ya está publicada en Render.
export class ErrorApi extends Error {
  constructor(mensaje, { estado = 0, sinConexion = false, bloqueada = false } = {}) {
    super(mensaje);
    this.estado = estado;
    this.sinConexion = sinConexion;
    this.bloqueada = bloqueada;
  }
}

// "credenciales" devuelve { llave, celular }. Se reciben de afuera para poder probar esto en la compu.
export function crearApi({ base, credenciales, pedir = (...a) => fetch(...a), exigirHttps = false }) {
  const raiz = String(base || '').trim().replace(/\/$/, '');

  const llamar = async (ruta, { metodo = 'GET', cuerpo, conLlave = true, tiempoLimite = 75_000 } = {}) => {
    if (!raiz) throw new ErrorApi('Falta configurar la dirección del servidor');
    if (exigirHttps && !raiz.startsWith('https://')) throw new ErrorApi('La dirección del servidor no es segura');
    const cabeceras = { Accept: 'application/json', 'Content-Type': 'application/json' };
    if (conLlave) {
      const { llave, celular } = await credenciales();
      if (!llave) throw new ErrorApi('No hay una sesión iniciada', { estado: 401 });
      cabeceras.Authorization = `Bearer ${llave}`;
      cabeceras['X-Dispositivo'] = celular.id;
    }
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), tiempoLimite);
    let respuesta;
    let texto;
    try {
      respuesta = await pedir(`${raiz}/cuidadora/v1${ruta}`, { method: metodo, headers: cabeceras, body: cuerpo ? JSON.stringify(cuerpo) : undefined, signal: control.signal });
      texto = await respuesta.text();
    } catch (error) {
      throw new ErrorApi(
        error?.name === 'AbortError' ? 'El servidor está tardando en responder. Probá de nuevo en un minuto.' : 'No hay conexión a internet.',
        { sinConexion: true }
      );
    } finally {
      clearTimeout(reloj);
    }
    let datos = null;
    try { datos = texto ? JSON.parse(texto) : null; } catch { /* no era JSON: una página de error de Render o de un wifi con ingreso */ }
    if (respuesta.ok && datos === null) throw new ErrorApi('No hay conexión a internet.', { sinConexion: true });
    if (!respuesta.ok) {
      const estado = respuesta.status;
      throw new ErrorApi(datos?.error || `El servidor respondió con el código ${estado}`, {
        estado,
        // 429: demasiados pedidos. 5xx: Render arrancando o la base sin responder. Se reintenta más tarde.
        sinConexion: estado === 429 || estado >= 500,
        bloqueada: estado === 403 && Boolean(datos?.detalle?.bloqueada)
      });
    }
    return datos;
  };

  const post = (ruta, cuerpo, opciones) => llamar(ruta, { metodo: 'POST', cuerpo, ...opciones });
  const sinLlave = { conLlave: false };
  return {
    celularRegistrado: (dispositivo) => post('/dispositivo', { dispositivo }, sinLlave),
    vincular: (codigo, pin, dispositivo) => post('/vincular', { codigo, pin, dispositivo }, sinLlave),
    reingresar: (pin, dispositivo) => post('/reingresar', { pin, dispositivo }, sinLlave),
    avisoPrivacidad: () => llamar('/aviso-privacidad', sinLlave),
    yo: () => llamar('/yo'),
    aceptarAviso: (version) => post('/consentimiento', { version }),
    retirarConsentimiento: () => llamar('/consentimiento', { metodo: 'DELETE' }),
    guardias: (desde, hasta) => llamar(`/guardias?desde=${desde}&hasta=${hasta}`),
    pagos: () => llamar('/pagos'),
    alerta: (tipo) => post('/alerta', { tipo }),
    // Todavía no está en Render: solo se usa si /yo responde funciones: ['fichajes'] (ver services/fichajes.js).
    fichar: (fichaje) => post('/fichajes', fichaje)
  };
}
