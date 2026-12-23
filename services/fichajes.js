// explicación del archivo: "Llegué" y "Me voy". Cada fichaje se guarda PRIMERO en el celular con su hora real y después se manda
// de a uno, cuando hay internet, para no saturar Render ni Clever. Si uno falla, se reintenta solo más tarde.
//
// Lo que recibe el servidor en POST /cuidadora/v1/fichajes:
//   { id, id_guardia, tipo: 'entrada'|'salida', momento (milisegundos), ubicacion: 'ok'|'sin-permiso'|'apagada'|'sin-senial',
//     latitud, longitud, precision_m, simulada }
// El "id" lo inventa el celular: si llega dos veces, el servidor tiene que contarlo una sola.
const PREFIJO = 'fichaje:';
const PAUSA_ENTRE_ENVIOS = 400;
const DIAS_GUARDADOS = 60;

export function crearFichajes({ almacen, api, nuevoId, ubicar, esperar = (ms) => new Promise((r) => { setTimeout(r, ms); }) }) {
  let enviando = null;
  const guardar = (f) => almacen.guardar(PREFIJO + f.id, f);
  const listar = async (idCuidadora) => (await almacen.listar(PREFIJO)).filter((f) => f.id_cuidadora === idCuidadora).sort((a, b) => a.momento - b.momento);

  return {
    listar,

    // Guarda la hora en el acto y recién después busca la ubicación (puede tardar unos segundos o no estar).
    async anotar({ idCuidadora, guardia, tipo, momento = Date.now() }) {
      const repetido = (await listar(idCuidadora)).find((f) => f.id_guardia === guardia.id && f.tipo === tipo && f.estado !== 'rechazado');
      if (repetido) return repetido;
      const base = { id: nuevoId(), id_cuidadora: idCuidadora, id_guardia: guardia.id, tipo, momento, estado: 'pendiente', error: null, latitud: null, longitud: null, precision_m: null, simulada: false };
      await guardar({ ...base, ubicacion: 'buscando' });
      const lugar = await ubicar().catch(() => ({ ubicacion: 'sin-senial' }));
      const completo = { ...base, ...lugar };
      await guardar(completo);
      return completo;
    },

    // Manda los pendientes, uno después de otro. Ante un corte se frena y sigue la próxima vez.
    // "alTerminarCadaUno" sirve para refrescar la pantalla.
    enviar(idCuidadora, { alTerminarCadaUno = () => {}, ahora = Date.now() } = {}) {
      enviando ??= (async () => {
        let enviados = 0;
        const pendientes = (await listar(idCuidadora)).filter((f) => f.estado === 'pendiente');
        for (const f of pendientes) {
          // Todavía está buscando la ubicación. Si pasó más de un minuto, la app se cerró en el medio: se manda sin ubicación.
          if (f.ubicacion === 'buscando' && ahora - f.momento < 60_000) continue;
          const { id, id_guardia, tipo, momento, latitud, longitud, precision_m, simulada } = f;
          const ubicacion = f.ubicacion === 'buscando' ? 'sin-senial' : f.ubicacion;
          if (enviados) await esperar(PAUSA_ENTRE_ENVIOS);
          try {
            await api.fichar({ id, id_guardia, tipo, momento, ubicacion, latitud, longitud, precision_m, simulada });
            await guardar({ ...f, ubicacion, estado: 'enviado', error: null });
            enviados += 1;
          } catch (error) {
            // Solo un dato que el servidor no acepta se descarta; lo demás (sin internet, sesión cerrada, ruta que falta) queda pendiente.
            if (![400, 409, 422].includes(error.estado)) throw error;
            await guardar({ ...f, ubicacion, estado: 'rechazado', error: error.message });
          }
          alTerminarCadaUno();
        }
        return enviados;
      })().finally(() => { enviando = null; });
      return enviando;
    },

    // Los ya enviados se borran del celular a los 60 días (la ubicación no tiene que quedar guardada para siempre).
    async limpiar(ahora = Date.now()) {
      const viejos = (await almacen.listar(PREFIJO)).filter((f) => f.estado !== 'pendiente' && ahora - f.momento > DIAS_GUARDADOS * 86_400_000);
      for (const f of viejos) await almacen.borrar(PREFIJO + f.id);
    }
  };
}
