// explicación del archivo: "Permisos del celular": qué permiso usa la app, para qué, si está activado y un botón para activarlo
import React, { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import Ayuda from '../components/Ayuda';
import Pantalla from '../components/Pantalla';
import { Boton, Fila, Tarjeta, Texto, Titulo } from '../components/ui';
import { colores, espacio, letra } from '../components/tema';
import { useSesion } from '../context/SesionContext';
import { abrirAjustes, leerPermisos, pedirAvisos, pedirUbicacion } from '../services/permisos.js';
import { programarRecordatorios } from '../services/recordatorios.js';

const LISTA = [
  { id: 'ubicacion', nombre: 'Ubicación', pedir: pedirUbicacion, para: 'Para que la agencia sepa que llegaste al domicilio. Se usa solo cuando tocás «Llegué» o «Me voy». La app no te sigue.' },
  { id: 'precisa', nombre: 'Ubicación precisa', pedir: pedirUbicacion, para: 'Sin esto el celular da una zona aproximada y puede parecer que estabas a varias cuadras.' },
  { id: 'avisos', nombre: 'Notificaciones', pedir: pedirAvisos, para: 'Para recordarte cada guardia una hora antes y avisarte cuando termina. No es obligatorio.' }
];

export default function PermisosScreen() {
  const { guardias } = useSesion();
  const [permisos, setPermisos] = useState(null);
  const leer = useCallback(() => leerPermisos().then(setPermisos), []);
  // Se vuelve a leer al regresar de los ajustes del celular.
  useEffect(() => {
    leer();
    const s = AppState.addEventListener('change', (e) => { if (e === 'active') leer(); });
    return () => s.remove();
  }, [leer]);

  const activar = async (p) => {
    if (!permisos[p.id].sePuedePedir) { await abrirAjustes(); return; }
    const dado = await p.pedir().catch(() => false);
    if (dado && p.id === 'avisos') programarRecordatorios(guardias);
    await leer();
  };

  return (
    <Pantalla>
      <Titulo>Permisos del celular</Titulo>
      <Texto estilo={{ marginBottom: espacio(14) }}>Vos decidís cuáles dar. Los podés sacar cuando quieras desde los ajustes del celular.</Texto>
      <Ayuda estilo={{ marginTop: 0 }}>Si un permiso está desactivado, la app anda igual, pero sin esa parte.</Ayuda>
      {permisos ? LISTA.map((p) => {
        const { activo, sePuedePedir } = permisos[p.id];
        return (
          <Tarjeta key={p.id}>
            <Fila>
              <Texto negrita estilo={{ fontSize: letra(18) }}>{p.nombre}</Texto>
              <Texto negrita estilo={{ color: activo ? colores.estadoActiva : colores.rojo }}>{activo ? 'Activado' : 'Desactivado'}</Texto>
            </Fila>
            <Texto estilo={{ marginTop: 6 }}>{p.para}</Texto>
            {activo ? null : <Boton texto={sePuedePedir ? 'Activar' : 'Activar desde los ajustes'} alTocar={() => activar(p)} estilo={{ marginTop: espacio(12) }} />}
          </Tarjeta>
        );
      }) : null}
      {permisos && !permisos.ubicacionPrendida ? <Tarjeta estilo={{ backgroundColor: colores.aviso }}><Texto>La ubicación del celular está apagada. Prendela desde la barra de arriba antes de marcar tu llegada.</Texto></Tarjeta> : null}
      <Boton texto="Abrir los ajustes del celular" variante="claro" alTocar={abrirAjustes} />
    </Pantalla>
  );
}
