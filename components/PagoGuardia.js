// explicación del archivo: cómo está el pago de una guardia terminada: pendiente, o pagado con el día, el medio y quién pagó
import React from 'react';
import { View } from 'react-native';
import { Texto } from './ui';
import { colores, espacio } from './tema';
import { useSesion } from '../context/SesionContext';
import { dinero, fechaCorta, importeDe, pagoDe, textoMedio } from '../services/calculos.js';

export default function PagoGuardia({ guardia: g }) {
  const { fichajes } = useSesion();
  const estado = pagoDe(g, fichajes);
  if (!estado) return null;
  const importe = Number(g.valor_hora) ? `: ${dinero(importeDe(g))}` : '';
  const { pago } = g;
  return (
    <View style={{ backgroundColor: estado === 'pagado' ? colores.blanco : colores.aviso, borderRadius: 10, padding: espacio(10), marginTop: espacio(10) }}>
      {estado === 'pagado' ? (
        <>
          <Texto negrita estilo={{ color: colores.estadoActiva }}>Pagada{importe}</Texto>
          <Texto chico>El {fechaCorta(pago.fecha)}{pago.medio ? ` · ${textoMedio(pago.medio)}` : ''}{pago.pagado_por ? ` · Pagó ${pago.pagado_por}` : ''}</Texto>
        </>
      ) : (
        <>
          <Texto negrita>Terminó tu guardia. Pago pendiente{importe}</Texto>
          <Texto chico>Cuando la agencia registre el pago, lo vas a ver acá.</Texto>
        </>
      )}
    </View>
  );
}
