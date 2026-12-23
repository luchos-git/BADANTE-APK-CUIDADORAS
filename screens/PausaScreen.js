// explicación del archivo: pantalla cuando el acceso está en pausa. No explica el motivo técnico: eso lo ve la agencia.
import React from 'react';
import { View } from 'react-native';
import { Marco } from '../components/Pantalla';
import { Boton, Tarjeta, Texto, Titulo } from '../components/ui';
import { espacio } from '../components/tema';
import { useSesion } from '../context/SesionContext';

export default function PausaScreen() {
  const { actualizar, conexion } = useSesion();
  const probando = conexion === 'actualizando';
  return (
    <Marco>
      <View style={{ padding: 14 }}>
        <Titulo>Tu acceso está en pausa</Titulo>
        <Tarjeta>
          <Texto>Comunicate con la agencia para volver a entrar. Tus guardias y tus pagos no se borraron.</Texto>
          <Boton texto={probando ? 'Un momento…' : 'Ya hablé, probar de nuevo'} grande desactivado={probando} alTocar={actualizar} estilo={{ marginTop: espacio(16) }} />
          {conexion === 'sin-conexion' ? <Texto chico estilo={{ marginTop: espacio(10) }}>No hay conexión a internet.</Texto> : null}
        </Tarjeta>
      </View>
    </Marco>
  );
}
