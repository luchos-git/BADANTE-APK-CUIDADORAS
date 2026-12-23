// explicación del archivo: pantalla principal: la guardia del momento con el botón "Llegué / Me voy", las próximas y la semana
import React, { useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Pantalla, { textoEstado } from '../components/Pantalla';
import { Boton, Tarjeta, Texto, Titulo } from '../components/ui';
import { colores, espacio, letra } from '../components/tema';
import Ayuda from '../components/Ayuda';
import Fichar, { Anotados } from '../components/Fichar';
import TarjetaGuardia from '../components/TarjetaGuardia';
import { useSesion } from '../context/SesionContext';
import { aplicarActualizacion, useActualizacion } from '../services/actualizaciones.js';
import { aDia, aFecha, dinero, fechaCorta, guardiaDelMomento, horasTexto, pagosPendientes, resumenSemana, sumarDias, textoMedio } from '../services/calculos.js';

// La hora avanza sola: el botón aparece aunque la app haya quedado abierta.
export const useAhora = () => {
  const [ahora, setAhora] = useState(new Date());
  useEffect(() => { const r = setInterval(() => setAhora(new Date()), 30_000); return () => clearInterval(r); }, []);
  return ahora;
};

export default function InicioScreen({ navigation }) {
  const sesion = useSesion();
  const { perfil, guardias, pagos, fichajes, mensaje } = sesion;
  const ahora = useAhora();
  const actualizacion = useActualizacion();
  const momento = guardiaDelMomento(guardias, fichajes, ahora);
  const proximas = guardias.filter((g) => aFecha(g.ingreso) > ahora && g.id !== momento?.guardia.id).slice(0, 3);
  const pendientes = pagosPendientes(guardias, fichajes, ahora);
  // La última que terminó queda a la vista: así, después de «Me voy», ve que el pago está pendiente.
  const ultima = pendientes.lista.find((g) => g.id !== momento?.guardia.id);
  // El último pago, si es de esta semana: es lo primero que quiere saber al abrir la app.
  const pago = pagos.find((p) => String(p.fecha) >= aDia(sumarDias(ahora, -7)));
  const semana = resumenSemana(guardias, ahora);

  return (
    <Pantalla>
      <Titulo>Hola, {String(perfil?.nombre_completo || '').split(' ')[0]}</Titulo>
      {mensaje ? <Texto estilo={{ color: colores.rojo, marginBottom: 10 }}>{mensaje}</Texto> : null}
      {actualizacion.fase === 'lista' ? (
        <TouchableOpacity accessibilityRole="button" onPress={aplicarActualizacion} style={{ backgroundColor: colores.aviso, borderRadius: 12, padding: 12, marginBottom: espacio(14) }}>
          <Texto negrita>Hay una mejora de la app. Tocá acá para aplicarla.</Texto>
        </TouchableOpacity>
      ) : null}

      {momento ? (
        <TarjetaGuardia guardia={momento.guardia} alTocar={() => navigation.navigate('Guardia', { id: momento.guardia.id })}>
          <Anotados guardia={momento.guardia} />
          <Fichar guardia={momento.guardia} accion={momento.accion} />
          <Ayuda estilo={{ marginBottom: 0 }}>{momento.accion === 'entrada'
            ? 'Tocá «Llegué» cuando estés en el domicilio. Se guarda la hora y dónde estás en ese momento.'
            : 'Tocá «Me voy» cuando termines, antes de irte del domicilio. Si no hay internet, se manda solo después.'}</Ayuda>
        </TarjetaGuardia>
      ) : (
        <Tarjeta><Texto>No tenés una guardia en este momento. El botón «Llegué» aparece 3 horas antes de que empiece.</Texto></Tarjeta>
      )}

      {pago ? (
        <TouchableOpacity accessibilityRole="button" accessibilityHint="Abre tus pagos" onPress={() => navigation.navigate('Pagos')}>
          <Tarjeta>
            <Texto negrita estilo={{ fontSize: letra(18), color: colores.estadoActiva }}>Pago hecho: {dinero(pago.monto)}</Texto>
            <Texto>El {fechaCorta(pago.fecha)}{pago.medio ? ` · ${textoMedio(pago.medio)}` : ''}{pago.pagado_por ? ` · Pagó ${pago.pagado_por}` : ''}</Texto>
          </Tarjeta>
        </TouchableOpacity>
      ) : null}
      {ultima ? (
        <>
          <Texto negrita estilo={{ fontSize: letra(18), marginBottom: espacio(10) }}>Tu última guardia sin pagar</Texto>
          <TarjetaGuardia guardia={ultima} alTocar={() => navigation.navigate('Guardia', { id: ultima.id })} />
          {pendientes.lista.length > 1 ? <Boton texto={`Ver los ${pendientes.lista.length} pagos pendientes`} variante="claro" alTocar={() => navigation.navigate('Pagos')} estilo={{ marginBottom: espacio(20) }} /> : null}
        </>
      ) : null}

      <Texto negrita estilo={{ fontSize: letra(18), marginBottom: espacio(10) }}>Próximas guardias</Texto>
      <Ayuda estilo={{ marginTop: 0 }}>Tocá una guardia para ver la dirección, cómo llegar y a quién llamar en una emergencia.</Ayuda>
      {proximas.length
        ? proximas.map((g) => <TarjetaGuardia key={g.id} guardia={g} alTocar={() => navigation.navigate('Guardia', { id: g.id })} />)
        : <Tarjeta><Texto>No hay más guardias cargadas por ahora.</Texto></Tarjeta>}
      <Boton texto="Ver todas mis guardias" variante="claro" alTocar={() => navigation.navigate('Guardias')} />

      <Tarjeta estilo={{ marginTop: espacio(20) }}>
        <Texto negrita estilo={{ fontSize: letra(18) }}>Esta semana (lunes a domingo)</Texto>
        <Texto estilo={{ marginTop: 6 }}>{semana.cantidad} {semana.cantidad === 1 ? 'guardia terminada' : 'guardias terminadas'}: {horasTexto(semana.horas)}</Texto>
        {semana.importe ? <Texto>Te corresponden {dinero(semana.importe)}</Texto> : null}
        <Ayuda estilo={{ marginBottom: 0 }}>Suma las guardias que ya terminaron esta semana, estén pagadas o no.</Ayuda>
        <Boton texto="Ver mis pagos" chico alTocar={() => navigation.navigate('Pagos')} estilo={{ marginTop: espacio(12), alignSelf: 'flex-start' }} />
      </Tarjeta>
      <View><Texto chico estilo={{ textAlign: 'center' }}>{textoEstado(sesion)}</Texto></View>
    </Pantalla>
  );
}
