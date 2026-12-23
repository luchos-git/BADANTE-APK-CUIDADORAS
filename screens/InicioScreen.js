// explicación del archivo: pantalla principal: la guardia del momento con el botón "Llegué / Me voy", las próximas y la semana
import React, { useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Pantalla, { textoEstado } from '../components/Pantalla';
import { Boton, Tarjeta, Texto, Titulo } from '../components/ui';
import { colores, espacio, letra } from '../components/tema';
import Fichar, { Anotados } from '../components/Fichar';
import TarjetaGuardia from '../components/TarjetaGuardia';
import { useSesion } from '../context/SesionContext';
import { aplicarActualizacion, useActualizacion } from '../services/actualizaciones.js';
import { aFecha, dinero, guardiaDelMomento, horasTexto, resumenSemana } from '../services/calculos.js';

// La hora avanza sola: el botón aparece aunque la app haya quedado abierta.
export const useAhora = () => {
  const [ahora, setAhora] = useState(new Date());
  useEffect(() => { const r = setInterval(() => setAhora(new Date()), 30_000); return () => clearInterval(r); }, []);
  return ahora;
};

export default function InicioScreen({ navigation }) {
  const sesion = useSesion();
  const { perfil, guardias, fichajes, mensaje } = sesion;
  const ahora = useAhora();
  const actualizacion = useActualizacion();
  const momento = guardiaDelMomento(guardias, fichajes, ahora);
  const proximas = guardias.filter((g) => aFecha(g.ingreso) > ahora && g.id !== momento?.guardia.id).slice(0, 3);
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
        </TarjetaGuardia>
      ) : (
        <Tarjeta><Texto>No tenés una guardia en este momento. El botón «Llegué» aparece 3 horas antes de que empiece.</Texto></Tarjeta>
      )}

      <Texto negrita estilo={{ fontSize: letra(18), marginBottom: espacio(10) }}>Próximas guardias</Texto>
      {proximas.length
        ? proximas.map((g) => <TarjetaGuardia key={g.id} guardia={g} alTocar={() => navigation.navigate('Guardia', { id: g.id })} />)
        : <Tarjeta><Texto>No hay más guardias cargadas por ahora.</Texto></Tarjeta>}
      <Boton texto="Ver todas mis guardias" variante="claro" alTocar={() => navigation.navigate('Guardias')} />

      <Tarjeta estilo={{ marginTop: espacio(20) }}>
        <Texto negrita estilo={{ fontSize: letra(18) }}>Esta semana (lunes a domingo)</Texto>
        <Texto estilo={{ marginTop: 6 }}>{semana.cantidad} {semana.cantidad === 1 ? 'guardia terminada' : 'guardias terminadas'}: {horasTexto(semana.horas)}</Texto>
        {semana.importe ? <Texto>Te corresponden {dinero(semana.importe)}</Texto> : null}
        <Boton texto="Ver mis pagos" chico alTocar={() => navigation.navigate('Pagos')} estilo={{ marginTop: espacio(12), alignSelf: 'flex-start' }} />
      </Tarjeta>
      <View><Texto chico estilo={{ textAlign: 'center' }}>{textoEstado(sesion)}</Texto></View>
    </Pantalla>
  );
}
