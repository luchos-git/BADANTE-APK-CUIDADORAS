// explicación del archivo: piezas visuales que se repiten en todas las pantallas (botones, campos, tarjetas, ventanas)
import React from 'react';
import { Modal, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from './TextoBase';
import { colores, espacio, estilosEstado, fuenteTitulo, letra } from './tema';

// Título con línea debajo ("Cuidadores", "Pacientes"...)
export function Titulo({ children, recuadro = false }) {
  if (recuadro) {
    return (
      <View style={estilos.tituloRecuadro}>
        <Text style={[estilos.titulo, { textAlign: 'center', fontSize: letra(26) }]}>{children}</Text>
        <View style={[estilos.subrayado, { width: '92%', alignSelf: 'center' }]} />
      </View>
    );
  }
  return (
    <View style={{ marginBottom: espacio(12), marginTop: 4 }}>
      <Text style={estilos.titulo}>{children}</Text>
      <View style={estilos.subrayado} />
    </View>
  );
}

export function Boton({ texto, alTocar, variante = 'oscuro', chico = false, grande = false, desactivado = false, estilo, accesible }) {
  const v = {
    oscuro: { fondo: colores.oscuro, texto: colores.sobreOscuro },
    claro: { fondo: colores.blanco, texto: colores.acento },
    rojo: { fondo: colores.rojo, texto: colores.sobreOscuro },
    azul: { fondo: colores.azul, texto: colores.sobreOscuro }
  }[variante];
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={accesible || texto}
      disabled={desactivado}
      onPress={alTocar}
      style={[estilos.boton, chico && estilos.botonChico, grande && estilos.botonGrande, { backgroundColor: v.fondo, opacity: desactivado ? 0.5 : 1 }, estilo]}
    >
      <Text style={[estilos.botonTexto, chico && { fontSize: letra(14) }, grande && { fontSize: letra(20) }, { color: v.texto }]}>{texto}</Text>
    </TouchableOpacity>
  );
}

export function Tarjeta({ children, estilo }) {
  return <View style={[estilos.tarjeta, estilo]}>{children}</View>;
}

export function EtiquetaEstado({ estado }) {
  const e = estilosEstado[estado] || estilosEstado.disponible;
  return (
    <View style={[estilos.etiqueta, { backgroundColor: e.fondo }]}>
      <Text style={{ color: e.texto, fontFamily: fuenteTitulo, fontSize: letra(14) }}>{e.etiqueta}</Text>
    </View>
  );
}

export function Campo({ etiqueta, valor, alCambiar, teclado = 'default', multilinea = false, placeholder, editable = true, estilo, maximo, autoCapitalize, secreto = false }) {
  return (
    <View style={[{ marginBottom: espacio(14) }, estilo]}>
      {etiqueta ? <Text style={estilos.etiquetaCampo}>{etiqueta}</Text> : null}
      <TextInput
        value={valor === null || valor === undefined ? '' : String(valor)}
        onChangeText={alCambiar}
        keyboardType={teclado}
        multiline={multilinea}
        placeholder={placeholder}
        placeholderTextColor={colores.placeholder}
        editable={editable}
        maxLength={maximo}
        autoCapitalize={autoCapitalize}
        secureTextEntry={secreto}
        accessibilityLabel={etiqueta || placeholder}
        style={[estilos.campo, multilinea && estilos.campoMultilinea, !editable && estilos.campoSoloLectura]}
      />
    </View>
  );
}

export function Fila({ children, estilo, separar = true }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: espacio(10), rowGap: espacio(10), justifyContent: separar ? 'space-between' : 'flex-start' }, estilo]}>{children}</View>;
}

export function Texto({ children, estilo, chico = false, negrita = false, serif = true, numberOfLines }) {
  return (
    <Text numberOfLines={numberOfLines} style={[{ color: colores.texto, fontFamily: serif ? fuenteTitulo : undefined, fontSize: chico ? letra(14) : letra(15), fontWeight: negrita ? '700' : '400' }, estilo]}>
      {children}
    </Text>
  );
}

export function Vacio({ texto }) {
  return <Text style={{ color: colores.texto, textAlign: 'center', marginVertical: 24, fontSize: letra(15) }}>{texto}</Text>;
}

// Pregunta de confirmación (en vez de Alert, que no funciona igual en la versión web).
export function ModalConfirmar({ visible, titulo, mensaje, textoSi = 'Sí', textoNo = 'Cancelar', alConfirmar, alCerrar, alNo, peligro = true }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={alCerrar}>
      <View style={estilos.fondoModal}>
        <View style={estilos.cajaModal}>
          <Text style={[estilos.titulo, { fontSize: letra(20), marginBottom: espacio(10) }]}>{titulo}</Text>
          {mensaje ? <Text style={{ fontSize: letra(15), color: colores.texto, marginBottom: espacio(16) }}>{mensaje}</Text> : null}
          <Fila>
            <Boton texto={textoNo} variante="claro" alTocar={alNo || alCerrar} estilo={{ borderWidth: 1, borderColor: colores.oscuro }} />
            <Boton texto={textoSi} variante={peligro ? 'rojo' : 'oscuro'} alTocar={alConfirmar} />
          </Fila>
        </View>
      </View>
    </Modal>
  );
}

export const estilos = StyleSheet.create({
  titulo: { fontFamily: fuenteTitulo, fontSize: letra(24), color: colores.texto },
  subrayado: { height: 2, backgroundColor: colores.oscuro, width: 150, marginTop: 2 },
  tituloRecuadro: { backgroundColor: colores.blanco, borderRadius: 12, paddingVertical: 10, marginBottom: espacio(16) },
  boton: { backgroundColor: colores.oscuro, borderRadius: 10, paddingVertical: espacio(11), paddingHorizontal: espacio(16), alignItems: 'center', justifyContent: 'center' },
  botonChico: { paddingVertical: espacio(8), paddingHorizontal: espacio(12), borderRadius: 8 },
  botonGrande: { paddingVertical: espacio(14), paddingHorizontal: espacio(22) },
  botonTexto: { color: colores.sobreOscuro, fontSize: letra(15), fontFamily: fuenteTitulo },
  tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 12, padding: espacio(16), marginBottom: espacio(16) },
  etiqueta: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' },
  etiquetaCampo: { fontSize: letra(14), color: colores.texto, marginBottom: espacio(6) },
  campo: { backgroundColor: colores.blanco, borderRadius: 10, paddingHorizontal: 12, paddingVertical: espacio(10), fontSize: letra(15), color: colores.texto, minHeight: espacio(44) },
  campoMultilinea: { minHeight: 90, textAlignVertical: 'top' },
  campoSoloLectura: { backgroundColor: colores.soloLectura },
  fondoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  cajaModal: { backgroundColor: colores.tarjeta, borderRadius: 14, padding: espacio(18), maxHeight: '90%' }
});
