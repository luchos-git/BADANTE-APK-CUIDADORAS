// explicación del archivo: todas las guardias de la cuidadora: las que vienen y las de los últimos 35 días
import React, { useState } from 'react';
import Ayuda from '../components/Ayuda';
import Pantalla from '../components/Pantalla';
import { Boton, Fila, Titulo, Vacio } from '../components/ui';
import { espacio } from '../components/tema';
import TarjetaGuardia from '../components/TarjetaGuardia';
import { useSesion } from '../context/SesionContext';
import { estadoGuardia } from '../services/calculos.js';

export default function GuardiasScreen({ navigation }) {
  const { guardias } = useSesion();
  const [anteriores, setAnteriores] = useState(false);
  const terminada = (g) => ['finalizada', 'inconclusa'].includes(estadoGuardia(g));
  const lista = anteriores ? guardias.filter(terminada).reverse() : guardias.filter((g) => !terminada(g));
  return (
    <Pantalla>
      <Titulo>Mis guardias</Titulo>
      <Fila separar={false} estilo={{ marginBottom: espacio(14) }}>
        <Boton texto="Las que vienen" variante={anteriores ? 'claro' : 'oscuro'} alTocar={() => setAnteriores(false)} />
        <Boton texto="Anteriores" variante={anteriores ? 'oscuro' : 'claro'} alTocar={() => setAnteriores(true)} />
      </Fila>
      <Ayuda estilo={{ marginTop: 0 }}>{anteriores
        ? 'Las de los últimos 35 días. En cada una ves si el pago está pendiente o ya se hizo.'
        : 'Las carga la agencia. Si un día u horario no coincide con lo que arreglaste, avisale.'}</Ayuda>
      {lista.length
        ? lista.map((g) => <TarjetaGuardia key={g.id} guardia={g} alTocar={() => navigation.navigate('Guardia', { id: g.id })} />)
        : <Vacio texto={anteriores ? 'No hay guardias en los últimos 35 días.' : 'No hay guardias cargadas por ahora.'} />}
    </Pantalla>
  );
}
