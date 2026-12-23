// explicación del archivo: lo primero que se lee: qué hace la app, cómo se usa y qué datos se juntan. El texto lo manda el servidor; sin aceptarlo no se muestra ningún dato.
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Marco } from '../components/Pantalla';
import { Boton, Tarjeta, Texto, Titulo } from '../components/ui';
import { colores, espacio, letra } from '../components/tema';
import { useSesion } from '../context/SesionContext';

export default function AvisoScreen() {
  const { aviso, aceptarAviso } = useSesion();
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const aceptar = async () => {
    setError('');
    setOcupado(true);
    try { await aceptarAviso(aviso.version); } catch (e) { setError(e.message); setOcupado(false); }
  };
  return (
    <Marco>
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
        <Titulo>Cómo funciona la app</Titulo>
        <Texto estilo={{ marginBottom: espacio(12) }}>Leelo una vez antes de empezar: para qué sirve, cómo se usa y qué datos se juntan.</Texto>
        <Tarjeta>
          {String(aviso?.texto || '').split('\n\n').map((parrafo, i) => (parrafo.startsWith('## ')
            ? <Texto key={i} negrita estilo={{ fontSize: letra(18), marginTop: i ? espacio(8) : 0, marginBottom: espacio(6) }}>{parrafo.slice(3)}</Texto>
            : <Texto key={i} serif={false} estilo={{ marginBottom: espacio(12) }}>{parrafo}</Texto>))}
        </Tarjeta>
        {error ? <Texto estilo={{ color: colores.rojo, marginBottom: espacio(12) }}>{error}</Texto> : null}
        <Boton texto={ocupado ? 'Un momento…' : 'Leí y acepto'} grande desactivado={ocupado} alTocar={aceptar} />
        <Texto chico estilo={{ marginTop: espacio(12), textAlign: 'center' }}>Si algo no se entiende o no estás de acuerdo, consultalo con la agencia antes de aceptar.</Texto>
      </ScrollView>
    </Marco>
  );
}
