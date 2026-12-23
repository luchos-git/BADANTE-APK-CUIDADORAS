// explicación del archivo: tarjeta con los datos principales de una guardia
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from './TextoBase';
import PagoGuardia from './PagoGuardia';
import { Texto } from './ui';
import { colores, espacio, fuenteTitulo, letra } from './tema';
import { aFecha, diaLargo, estadoGuardia, horario, horasDe, horasTexto } from '../services/calculos.js';

export const ESTADOS = { proxima: 'Próxima', activa: 'En curso', finalizada: 'Terminada', inconclusa: 'Inconclusa' };

export default function TarjetaGuardia({ guardia: g, alTocar, children }) {
  const estado = estadoGuardia(g);
  const contenido = (
    <>
      <View style={estilos.arriba}>
        <Text style={estilos.dia}>{diaLargo(aFecha(g.ingreso))}</Text>
        {estado === 'proxima' ? null : <Text style={[estilos.estado, estado === 'inconclusa' && { color: colores.rojo }]}>{ESTADOS[estado]}</Text>}
      </View>
      <Text style={estilos.horario}>{horario(g)}</Text>
      <Texto negrita estilo={{ marginTop: 6, fontSize: letra(17) }}>{g.paciente || 'Paciente a confirmar'}</Texto>
      <Texto>{[g.direccion, g.localidad_paciente || g.localidad].filter(Boolean).join(', ') || 'Dirección a confirmar'}</Texto>
      <Texto chico>{horasTexto(horasDe(g))}</Texto>
      <PagoGuardia guardia={g} />
    </>
  );
  return (
    <View style={estilos.tarjeta}>
      {alTocar ? <TouchableOpacity accessibilityRole="button" accessibilityHint="Abre los datos de la guardia" onPress={alTocar}>{contenido}</TouchableOpacity> : contenido}
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 12, padding: espacio(16), marginBottom: espacio(14) },
  arriba: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 8 },
  dia: { fontFamily: fuenteTitulo, fontSize: letra(20), color: colores.texto },
  estado: { fontSize: letra(14), fontWeight: '700', color: colores.estadoActiva },
  horario: { fontSize: letra(18), color: colores.acento, fontWeight: '700' }
});
