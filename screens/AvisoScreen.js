// explicación del archivo: aviso de privacidad. El texto lo manda el servidor; sin aceptarlo no se muestra ningún dato.
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Marco } from '../components/Pantalla';
import { Boton, Tarjeta, Texto, Titulo } from '../components/ui';
import { colores, espacio } from '../components/tema';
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
        <Titulo>Tus datos y la app</Titulo>
        <Texto estilo={{ marginBottom: espacio(12) }}>Antes de empezar, leé cómo se usan tus datos.</Texto>
        <Tarjeta>
          {String(aviso?.texto || '').split('\n\n').map((parrafo, i) => <Texto key={i} serif={false} estilo={{ marginBottom: espacio(12) }}>{parrafo}</Texto>)}
        </Tarjeta>
        {error ? <Texto estilo={{ color: colores.rojo, marginBottom: espacio(12) }}>{error}</Texto> : null}
        <Boton texto={ocupado ? 'Un momento…' : 'Leí y acepto'} grande desactivado={ocupado} alTocar={aceptar} />
        <Texto chico estilo={{ marginTop: espacio(12), textAlign: 'center' }}>Si no estás de acuerdo, cerrá la app y hablá con la agencia.</Texto>
      </ScrollView>
    </Marco>
  );
}
