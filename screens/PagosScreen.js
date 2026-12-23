// explicación del archivo: pagos que recibió la cuidadora, con el total de cada mes
import React from 'react';
import Pantalla from '../components/Pantalla';
import { Fila, Tarjeta, Texto, Titulo, Vacio } from '../components/ui';
import { espacio, letra } from '../components/tema';
import { useSesion } from '../context/SesionContext';
import { MESES, dinero, fechaCorta, horasTexto } from '../services/calculos.js';

export default function PagosScreen() {
  const { pagos } = useSesion();
  const meses = [];
  for (const p of pagos) {
    const mes = String(p.fecha).slice(0, 7);
    if (meses.at(-1)?.mes !== mes) meses.push({ mes, total: 0, pagos: [] });
    meses.at(-1).pagos.push(p);
    meses.at(-1).total += Number(p.monto) || 0;
  }
  return (
    <Pantalla>
      <Titulo>Mis pagos</Titulo>
      {meses.map((m) => (
        <React.Fragment key={m.mes}>
          <Fila estilo={{ marginBottom: espacio(10) }}>
            <Texto negrita estilo={{ fontSize: letra(18) }}>{MESES[Number(m.mes.slice(5)) - 1]} de {m.mes.slice(0, 4)}</Texto>
            <Texto negrita estilo={{ fontSize: letra(18) }}>{dinero(m.total)}</Texto>
          </Fila>
          {m.pagos.map((p) => (
            <Tarjeta key={p.id}>
              <Fila>
                <Texto negrita estilo={{ fontSize: letra(18) }}>{dinero(p.monto)}</Texto>
                <Texto>{fechaCorta(p.fecha)}</Texto>
              </Fila>
              <Texto>{[p.medio, Number(p.horas) ? horasTexto(p.horas) : null].filter(Boolean).join(' · ')}</Texto>
              {p.periodo_desde ? <Texto chico>Del {fechaCorta(p.periodo_desde)} al {fechaCorta(p.periodo_hasta)}</Texto> : null}
              {p.concepto ? <Texto chico>{p.concepto}</Texto> : null}
            </Tarjeta>
          ))}
        </React.Fragment>
      ))}
      {pagos.length ? <Texto chico>Si ves algo que no coincide con lo que recibiste, avisale a la agencia.</Texto> : <Vacio texto="Todavía no hay pagos registrados." />}
    </Pantalla>
  );
}
