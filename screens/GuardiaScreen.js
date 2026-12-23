// explicación del archivo: detalle de una guardia: horario, dirección con mapa, emergencias, fichaje y lo que se cobra
import React from 'react';
import { Linking } from 'react-native';
import Ayuda from '../components/Ayuda';
import Pantalla from '../components/Pantalla';
import { Boton, Tarjeta, Texto, Titulo, Vacio } from '../components/ui';
import { espacio } from '../components/tema';
import Fichar, { Anotados } from '../components/Fichar';
import TarjetaGuardia from '../components/TarjetaGuardia';
import { useSesion } from '../context/SesionContext';
import { useAhora } from './InicioScreen';
import { dinero, horasTexto, importeDe, queFichar } from '../services/calculos.js';

const abrir = (direccion) => Linking.openURL(direccion).catch(() => {});

export default function GuardiaScreen({ route }) {
  const { guardias, fichajes } = useSesion();
  const ahora = useAhora();
  const g = guardias.find((x) => x.id === route.params?.id);
  if (!g) return <Pantalla><Vacio texto="Esta guardia ya no está asignada a vos." /></Pantalla>;
  const lugar = [g.direccion, g.localidad_paciente || g.localidad].filter(Boolean).join(', ');
  const telefono = String(g.emergencia_telefono || '').replace(/[^\d+*#]/g, '');
  return (
    <Pantalla>
      <Titulo>Guardia</Titulo>
      <TarjetaGuardia guardia={g}>
        <Anotados guardia={g} />
        <Fichar guardia={g} accion={queFichar(g, fichajes, ahora)} />
        <Ayuda estilo={{ marginBottom: 0 }}>«Llegué» aparece 3 horas antes de empezar. Después de marcarlo, en el mismo lugar aparece «Me voy».</Ayuda>
        {g.direccion ? <Boton texto="Cómo llegar" variante="claro" alTocar={() => abrir(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lugar}, Argentina`)}`)} estilo={{ marginTop: espacio(12) }} /> : null}
      </TarjetaGuardia>

      <Tarjeta>
        <Texto negrita>En una emergencia</Texto>
        <Ayuda>El botón abre el teléfono con el número ya escrito. Después de llamar, avisale a la agencia.</Ayuda>
        {telefono ? (
          <>
            <Texto>{g.emergencia_servicio || 'Servicio de emergencias'}: {g.emergencia_telefono}</Texto>
            <Boton texto="Llamar a emergencias" variante="rojo" grande alTocar={() => abrir(`tel:${telefono}`)} estilo={{ marginTop: espacio(10) }} />
          </>
        ) : (
          <>
            <Texto>La agencia no cargó un servicio para este paciente. El 107 (SAME) o el 911 atienden emergencias.</Texto>
            <Boton texto="Llamar al 911" variante="rojo" grande alTocar={() => abrir('tel:911')} estilo={{ marginTop: espacio(10) }} />
          </>
        )}
      </Tarjeta>

      {Number(g.valor_hora) ? (
        <Tarjeta>
          <Texto negrita>Lo que se te paga</Texto>
          <Texto>Valor de la hora: {dinero(g.valor_hora)}</Texto>
          {Number(g.horas_dobles) ? <Texto>Horas en feriado (valen doble): {horasTexto(g.horas_dobles)}</Texto> : null}
          <Texto>Total de la guardia: {dinero(importeDe(g))}</Texto>
          <Ayuda estilo={{ marginBottom: 0 }}>Son las horas de la guardia por el valor de la hora. Las horas en feriado se pagan doble.</Ayuda>
        </Tarjeta>
      ) : null}
      <Texto chico>Los datos del paciente son confidenciales: no los compartas.</Texto>
    </Pantalla>
  );
}
