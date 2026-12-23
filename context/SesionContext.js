// explicación del archivo: el centro de la app: la sesión de la cuidadora, sus datos guardados y el envío de fichajes.
// Fases:
//   cargando     leyendo el celular
//   ingreso      no hay sesión: pide el código (primera vez) o el PIN (celular ya registrado)
//   conectando   hay sesión, pero falta bajar los datos por primera vez
//   aviso        tiene que leer y aceptar el aviso de privacidad
//   adentro      usando la app (anda con o sin internet)
//   pausa        la agencia o el servidor pausó su acceso
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Network from 'expo-network';
import { crearApi } from '../services/api.js';
import { almacen } from '../services/almacen';
import { llavero } from '../services/llavero';
import { esteCelular, tieneRoot } from '../services/celular.js';
import { crearFichajes } from '../services/fichajes.js';
import { ubicar } from '../services/ubicacion.js';
import { nuevoId } from '../services/ids.js';
import { aDia, sumarDias } from '../services/calculos.js';
import { programarRecordatorios, quitarRecordatorios } from '../services/recordatorios.js';
import { buscarActualizacion } from '../services/actualizaciones.js';

const CADA_CUANTO_ACTUALIZA = 5 * 60_000;   // al volver a abrir la app, no más seguido que esto
const CADA_CUANTO_REINTENTA = 2 * 60_000;   // fichajes sin enviar, con la app abierta
const DATOS = ['perfil', 'guardias', 'pagos'];

let llave = null;
const api = crearApi({
  base: process.env.EXPO_PUBLIC_API_URL,
  exigirHttps: !__DEV__,
  credenciales: async () => ({ llave, celular: await esteCelular() })
});
const fichador = crearFichajes({ almacen, api, nuevoId, ubicar });

const Contexto = createContext(null);
export const useSesion = () => useContext(Contexto);

const VACIO = { fase: 'cargando', perfil: null, guardias: [], pagos: [], fichajes: [], aviso: null, registrado: null, mensaje: '', conexion: 'ok', actualizado: null };

export function SesionProvider({ children }) {
  const [estado, setEstado] = useState(VACIO);
  const cambiar = useCallback((c) => setEstado((e) => ({ ...e, ...c })), []);
  const perfil = useRef(null);
  const ultimaVez = useRef(0);
  const enCurso = useRef(null);

  const olvidarDatos = useCallback(async () => {
    perfil.current = null;
    ultimaVez.current = 0;
    for (const d of DATOS) await almacen.borrar(d);
    await quitarRecordatorios();
  }, []);

  // ¿Este celular ya está registrado? Si lo está, alcanza con el PIN. null = no se pudo preguntar (sin internet).
  const preguntarRegistrado = useCallback(async () => {
    cambiar({ registrado: null, conexion: 'actualizando' });
    try {
      const r = await api.celularRegistrado(await esteCelular());
      cambiar({ registrado: r.registrado, conexion: 'ok' });
    } catch (e) {
      cambiar({ conexion: e.sinConexion ? 'sin-conexion' : 'ok', mensaje: e.sinConexion ? '' : e.message });
    }
  }, [cambiar]);

  const cerrarSesion = useCallback(async (mensaje = '') => {
    llave = null;
    await llavero.borrar('llave');
    await olvidarDatos();
    setEstado({ ...VACIO, fase: 'ingreso', mensaje });
    await preguntarRegistrado();
  }, [olvidarDatos, preguntarRegistrado]);

  // Errores que cambian de pantalla. Devuelve true si ya se ocupó.
  const atender = useCallback(async (error) => {
    if (error.bloqueada) {
      await olvidarDatos();
      setEstado({ ...VACIO, fase: 'pausa' });
      return true;
    }
    if (error.estado === 401) {
      await cerrarSesion(error.message);
      return true;
    }
    return false;
  }, [cerrarSesion, olvidarDatos]);

  const releerFichajes = useCallback(async () => {
    if (perfil.current) cambiar({ fichajes: await fichador.listar(perfil.current.id) });
  }, [cambiar]);

  const enviarFichajes = useCallback(async () => {
    // Solo si el servidor ya dijo que sabe recibirlos: pedir una ruta que no existe cuenta como intento sospechoso.
    if (!llave || !perfil.current?.funciones?.includes('fichajes')) return;
    try {
      await fichador.enviar(perfil.current.id, { alTerminarCadaUno: releerFichajes });
    } catch (e) {
      // La ruta desapareció (se volvió a una versión vieja del servidor): no se insiste hasta que /yo la vuelva a ofrecer.
      if (e.estado === 404 && perfil.current) perfil.current = { ...perfil.current, funciones: [] };
      if (!(await atender(e)) && e.sinConexion) cambiar({ conexion: 'sin-conexion' });
    }
  }, [atender, cambiar, releerFichajes]);

  // Baja lo suyo del servidor. De a un pedido por vez, para no cargar a Render.
  const actualizar = useCallback(() => {
    enCurso.current ??= (async () => {
      cambiar({ conexion: 'actualizando', mensaje: '' });
      try {
        const yo = await api.yo();
        if (!yo.consentimiento) {
          await olvidarDatos();
          const aviso = await api.avisoPrivacidad();
          cambiar({ fase: 'aviso', aviso, conexion: 'ok', guardias: [], pagos: [] });
          return;
        }
        const nuevo = { ...yo.cuidadora, funciones: Array.isArray(yo.funciones) ? yo.funciones : [] };
        const hoy = new Date();
        const { guardias } = await api.guardias(aDia(sumarDias(hoy, -35)), aDia(sumarDias(hoy, 60)));
        const { pagos } = await api.pagos();
        await almacen.guardar('guardias', guardias);
        await almacen.guardar('pagos', pagos);
        // El perfil va último: si está guardado, es que los datos de arriba también.
        await almacen.guardar('perfil', { ...nuevo, actualizado: Date.now() });
        perfil.current = nuevo;
        ultimaVez.current = Date.now();
        cambiar({ fase: 'adentro', perfil: nuevo, guardias, pagos, fichajes: await fichador.listar(nuevo.id), conexion: 'ok', actualizado: ultimaVez.current });
        programarRecordatorios(guardias);
        await enviarFichajes();
      } catch (e) {
        if (!(await atender(e))) cambiar({ conexion: e.sinConexion ? 'sin-conexion' : 'ok', mensaje: e.sinConexion ? '' : e.message });
      }
    })().finally(() => { enCurso.current = null; });
    return enCurso.current;
  }, [atender, cambiar, enviarFichajes, olvidarDatos]);

  // ---------- arranque ----------
  useEffect(() => {
    (async () => {
      llave = await llavero.leer('llave');
      if (!llave) {
        cambiar({ fase: 'ingreso' });
        await preguntarRegistrado();
        return;
      }
      const guardado = await almacen.leer('perfil');
      if (guardado) {
        // Abre al instante con lo guardado, aunque no haya internet; después se actualiza por detrás.
        perfil.current = guardado;
        await fichador.limpiar();
        cambiar({
          fase: 'adentro', perfil: guardado, actualizado: guardado.actualizado,
          guardias: (await almacen.leer('guardias')) || [], pagos: (await almacen.leer('pagos')) || [], fichajes: await fichador.listar(guardado.id)
        });
      } else {
        cambiar({ fase: 'conectando' });
      }
      await actualizar();
      if (llave && !(await almacen.leer('root-avisado')) && await tieneRoot()) {
        await api.alerta('celular-root').then(() => almacen.guardar('root-avisado', true)).catch(() => {});
      }
    })().catch((e) => cambiar({ fase: 'error', mensaje: e.message }));
    buscarActualizacion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- volver a la app, recuperar internet y reintentos ----------
  useEffect(() => {
    const alVolver = () => {
      if (!llave || !perfil.current) return;
      if (Date.now() - ultimaVez.current > CADA_CUANTO_ACTUALIZA) actualizar(); else enviarFichajes();
    };
    const app = AppState.addEventListener('change', (s) => { if (s === 'active') alVolver(); });
    let habia = true;
    const red = Network.addNetworkStateListener(({ isInternetReachable, isConnected }) => {
      const hay = isInternetReachable ?? isConnected ?? true;
      if (hay && !habia) alVolver();
      habia = hay;
    });
    const reloj = setInterval(async () => {
      if (AppState.currentState !== 'active' || !llave || !perfil.current) return;
      if ((await fichador.listar(perfil.current.id)).some((f) => f.estado === 'pendiente')) enviarFichajes();
    }, CADA_CUANTO_REINTENTA);
    return () => { app.remove(); red.remove(); clearInterval(reloj); };
  }, [actualizar, enviarFichajes]);

  // ---------- acciones de las pantallas (los errores de estas los muestra cada pantalla) ----------
  const acciones = useMemo(() => {
    const entrar = async (pedido) => {
      const r = await pedido;
      llave = r.llave;
      await llavero.guardar('llave', llave);
      cambiar({ fase: 'conectando', mensaje: '' });
      await actualizar();
    };
    return {
      actualizar,
      preguntarRegistrado,
      entrarConCodigo: async (codigo, pin) => entrar(api.vincular(codigo, pin, await esteCelular())),
      entrarConPin: async (pin) => entrar(api.reingresar(pin, await esteCelular())),
      aceptarAviso: async (version) => {
        try { await api.aceptarAviso(version); } catch (e) { if (!(await atender(e))) throw e; return; }
        cambiar({ fase: 'conectando' });
        await actualizar();
      },
      retirarConsentimiento: async () => {
        try { await api.retirarConsentimiento(); } catch (e) { if (!(await atender(e))) throw e; return; }
        await cerrarSesion('Retiraste tu consentimiento y se cerró la sesión de este celular.');
      },
      fichar: async (guardia, tipo) => {
        const f = await fichador.anotar({ idCuidadora: perfil.current.id, guardia, tipo });
        await releerFichajes();
        enviarFichajes().then(enviarFichajes).catch(() => {}); // la segunda pasada toma lo que se anotó mientras se enviaba
        return f;
      }
    };
  }, [actualizar, atender, cambiar, cerrarSesion, enviarFichajes, preguntarRegistrado, releerFichajes]);

  const valor = useMemo(() => ({ ...estado, ...acciones, sinEnviar: estado.fichajes.filter((f) => f.estado === 'pendiente').length }), [estado, acciones]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
