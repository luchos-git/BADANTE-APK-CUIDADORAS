// explicación del archivo: nota corta que explica cómo funciona cada parte. Se pueden ocultar todas desde Configuración.
import React from 'react';
import { View } from 'react-native';
import { Texto } from './ui';
import { colores, espacio, preferencias } from './tema';

export default function Ayuda({ children, estilo }) {
  if (preferencias.ayudas === 'no') return null;
  return (
    <View style={[{ borderLeftWidth: 4, borderLeftColor: colores.linea, paddingLeft: espacio(10), marginTop: espacio(8), marginBottom: espacio(12) }, estilo]}>
      <Texto chico serif={false} estilo={{ color: colores.gris }}>{children}</Texto>
    </View>
  );
}
