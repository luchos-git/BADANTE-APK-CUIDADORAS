// explicación del archivo: el botón grande "Llegué" / "Me voy", con la pregunta de confirmación y el aviso si falta la ubicación
import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text } from './TextoBase';
import { Boton, ModalConfirmar, Texto } from './ui';
import { colores, espacio, letra } from './tema';
import { useSesion } from '../context/SesionContext';
import { leerPermisos, pedirUbicacion } from '../services/permisos.js';
import { horaDe } from '../services/calculos.js';

const TEXTOS = {
  entrada: { boton: 'Llegué', pregunta: '¿Anoto tu llegada?', hecho: 'Llegada' },
  salida: { boton: 'Me voy', pregunta: '¿Anoto tu salida?', hecho: 'Salida' }
};
const SIN_UBICACION = {
  'sin-permiso': 'sin ubicación (falta el permiso)',
  apagada: 'sin ubicación (estaba apagada)',
  'sin-senial': 'sin ubicación (no hubo señal)',
  buscando: 'buscando la ubicación…',
  ok: 'con ubicación'
};

// Renglones con lo que ya se anotó en esta guardia.
export function Anotados({ guardia }) {
  const { fichajes, perfil } = useSesion();
  const suyos = fichajes.filter((f) => f.id_guardia === guardia.id);
  if (!suyos.length) return null;
  const recibe = perfil?.funciones?.includes('fichajes');
  return (
    <View style={{ marginTop: espacio(10), gap: 4 }}>
      {suyos.map((f) => (
        <View key={f.id}>
          <Texto negrita>{TEXTOS[f.tipo].hecho}: {horaDe(new Date(f.momento))}, {SIN_UBICACION[f.ubicacion]}</Texto>
          <Texto chico estilo={f.estado === 'rechazado' ? { color: colores.rojo } : null}>
            {f.estado === 'enviado' ? 'La agencia ya lo recibió.'
              : f.estado === 'rechazado' ? `No se pudo registrar: ${f.error} Avisale a la agencia.`
                : recibe ? 'Guardado en el celular. Se manda solo cuando haya internet.'
                  : 'Guardado en el celular. La agencia todavía no activó esta función.'}
          </Texto>
        </View>
      ))}
    </View>
  );
}

export default function Fichar({ guardia, accion }) {
  const { fichar } = useSesion();
  const navegacion = useNavigation();
  const [ventana, setVentana] = useState(null); // confirmar | explicar | sin-permiso
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  if (!accion) return null;
  const t = TEXTOS[accion];

  const tocar = async () => {
    setError('');
    const { ubicacion } = await leerPermisos();
    setVentana(ubicacion.activo ? 'confirmar' : ubicacion.sePuedePedir ? 'explicar' : 'sin-permiso');
  };
  const permitir = async () => {
    setVentana(null);
    setVentana(await pedirUbicacion().catch(() => false) ? 'confirmar' : 'sin-permiso');
  };
  const anotar = async () => {
    setVentana(null);
    setOcupado(true);
    try { await fichar(guardia, accion); } catch (e) { setError(`No se pudo guardar: ${e.message}. Probá de nuevo.`); } finally { setOcupado(false); }
  };

  return (
    <View style={{ marginTop: espacio(12) }}>
      <Boton texto={ocupado ? 'Anotando…' : t.boton} grande desactivado={ocupado} alTocar={tocar} estilo={{ paddingVertical: espacio(20) }} />
      {ocupado ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
          <ActivityIndicator color={colores.acento} />
          <Texto chico>La hora ya quedó guardada. Buscando la ubicación…</Texto>
        </View>
      ) : null}
      {error ? <Text style={{ color: colores.rojo, fontSize: letra(14), marginTop: 8 }}>{error}</Text> : null}

      <ModalConfirmar visible={ventana === 'confirmar'} titulo={t.pregunta} peligro={false} textoSi={`Sí, ${t.boton.toLowerCase()}`}
        mensaje={`${guardia.paciente || 'Tu guardia'}. Se guarda la hora de ahora (${horaDe(new Date())}) y dónde estás en este momento.`}
        alCerrar={() => setVentana(null)} alConfirmar={anotar} />
      <ModalConfirmar visible={ventana === 'explicar'} titulo="Permiso de ubicación" peligro={false} textoSi="Continuar"
        mensaje="La app mira dónde estás solamente cuando tocás «Llegué» o «Me voy», para que la agencia sepa que estás en el domicilio. No te sigue durante la guardia ni con la app cerrada."
        alCerrar={() => setVentana('sin-permiso')} alConfirmar={permitir} />
      <ModalConfirmar visible={ventana === 'sin-permiso'} titulo="Sin permiso de ubicación" peligro={false} textoSi="Anotar igual" textoNo="Dar permiso"
        mensaje="Podés anotar la hora igual, pero la agencia va a ver que falta la ubicación."
        alCerrar={() => setVentana(null)} alNo={() => { setVentana(null); navegacion.navigate('Permisos'); }} alConfirmar={anotar} />
    </View>
  );
}
