// explicación del archivo: marco común de las pantallas: barra "BADANTE", menú lateral y estado de la conexión
import React, { useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Text } from './TextoBase';
import { colores, fuenteTitulo, letra } from './tema';
import { useSesion } from '../context/SesionContext';
import { aDia, horaDe } from '../services/calculos.js';

const SECCIONES = [
  ['Inicio', 'Inicio'],
  ['Mis guardias', 'Guardias'],
  ['Mis pagos', 'Pagos'],
  ['Permisos del celular', 'Permisos'],
  ['Configuración', 'Configuracion']
];

export function textoEstado({ conexion, actualizado, sinEnviar }) {
  const falta = sinEnviar ? ` · ${sinEnviar} sin enviar` : '';
  if (conexion === 'actualizando') return `Actualizando…${falta}`;
  if (conexion === 'sin-conexion') return `Sin internet: lo que anotes queda guardado${falta}`;
  if (!actualizado) return falta.slice(3);
  const f = new Date(actualizado);
  const cuando = aDia(f) === aDia(new Date()) ? `hoy a las ${horaDe(f)}` : `el ${f.getDate()}/${f.getMonth() + 1} a las ${horaDe(f)}`;
  return `Actualizado ${cuando}${falta}`;
}
const colorEstado = ({ conexion, sinEnviar }) => (conexion === 'sin-conexion' ? '#E0A866' : conexion === 'actualizando' || sinEnviar ? '#E6D27A' : '#8FD0F0');

// Barra de arriba sola, para las pantallas sin menú (ingreso, aviso, pausa).
export function Marco({ children, derecha = null }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.encabezado }} edges={['top']}>
      <View style={estilos.encabezado}>
        <Text style={estilos.marca}>BADANTE</Text>
        {derecha}
      </View>
      <View style={{ flex: 1, backgroundColor: colores.fondo }}>{children}</View>
    </SafeAreaView>
  );
}

export default function Pantalla({ children }) {
  const navegacion = useNavigation();
  const sesion = useSesion();
  const [menu, setMenu] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  const refrescar = async () => {
    setRefrescando(true);
    try { await sesion.actualizar(); } finally { setRefrescando(false); }
  };

  const botones = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <View style={[estilos.punto, { backgroundColor: colorEstado(sesion) }]} accessibilityLabel={textoEstado(sesion)} />
      <TouchableOpacity onPress={() => setMenu(true)} accessibilityRole="button" accessibilityLabel="Abrir menú" style={estilos.hamburguesa}>
        {[0, 1, 2].map((i) => <View key={i} style={estilos.barraMenu} />)}
      </TouchableOpacity>
    </View>
  );

  return (
    <Marco derecha={botones}>
      <ScrollView
        contentContainerStyle={{ padding: 14, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.acento} />}
      >
        {children}
      </ScrollView>

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={estilos.fondoMenu} onPress={() => setMenu(false)}>
          <Pressable style={estilos.menu} onPress={() => {}}>
            <Text style={[estilos.marca, { marginBottom: 16 }]}>Menú</Text>
            {SECCIONES.map(([texto, destino]) => (
              <TouchableOpacity key={destino} accessibilityRole="button" onPress={() => { setMenu(false); navegacion.navigate(destino); }} style={estilos.itemMenu}>
                <Text style={estilos.itemMenuTexto}>{texto}</Text>
              </TouchableOpacity>
            ))}
            <View style={{ flex: 1 }} />
            <TouchableOpacity accessibilityRole="button" onPress={() => { setMenu(false); sesion.actualizar(); }} style={estilos.itemMenu}>
              <Text style={[estilos.itemMenuTexto, { fontSize: letra(16) }]}>Actualizar ahora</Text>
              <Text style={{ color: '#D5E8F5', fontSize: letra(14), marginTop: 2 }}>{textoEstado(sesion)}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </Marco>
  );
}

const estilos = StyleSheet.create({
  encabezado: { height: 64, backgroundColor: colores.encabezado, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 },
  marca: { color: colores.sobreOscuro, fontSize: letra(22), letterSpacing: 0.5 },
  punto: { width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: '#0006' },
  hamburguesa: { padding: 10, gap: 5 },
  barraMenu: { width: 26, height: 4, borderRadius: 3, backgroundColor: colores.sobreOscuro },
  fondoMenu: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', flexDirection: 'row', justifyContent: 'flex-end' },
  menu: { width: '76%', maxWidth: 330, backgroundColor: colores.encabezado, paddingTop: 54, paddingHorizontal: 18, paddingBottom: 30 },
  itemMenu: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colores.linea },
  itemMenuTexto: { color: colores.sobreOscuro, fontSize: letra(20), fontFamily: fuenteTitulo }
});
