// explicación del archivo: archivo principal: bloquea las capturas de pantalla y muestra lo que corresponde según la sesión
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { SesionProvider, useSesion } from './context/SesionContext';
import { Text } from './components/TextoBase';
import { Boton } from './components/ui';
import { colores, letra, modoOscuro } from './components/tema';

import IngresoScreen from './screens/IngresoScreen';
import AvisoScreen from './screens/AvisoScreen';
import PausaScreen from './screens/PausaScreen';
import InicioScreen from './screens/InicioScreen';
import GuardiasScreen from './screens/GuardiasScreen';
import GuardiaScreen from './screens/GuardiaScreen';
import PagosScreen from './screens/PagosScreen';
import PermisosScreen from './screens/PermisosScreen';
import ConfiguracionScreen from './screens/ConfiguracionScreen';

const Pila = createNativeStackNavigator();
const base = modoOscuro ? DarkTheme : DefaultTheme;
const temaNavegacion = { ...base, colors: { ...base.colors, background: colores.fondo, card: colores.encabezado, text: colores.texto } };

function Rutas() {
  const { fase, conexion, mensaje, actualizar } = useSesion();
  if (fase === 'ingreso') return <IngresoScreen />;
  if (fase === 'aviso') return <AvisoScreen />;
  if (fase === 'pausa') return <PausaScreen />;
  if (fase !== 'adentro') {
    const frenado = fase === 'conectando' && conexion !== 'actualizando';
    return (
      <View style={{ flex: 1, backgroundColor: colores.fondo, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 18 }}>
        {fase === 'error' ? (
          <Text style={{ textAlign: 'center' }}>No se pudo abrir la app: {mensaje}. Cerrala y volvé a abrirla. Si sigue igual, avisale a la agencia.</Text>
        ) : frenado ? (
          <>
            <Text style={{ textAlign: 'center', fontSize: letra(17) }}>{mensaje || 'No hay conexión a internet. Hace falta solo esta vez, para bajar tus guardias.'}</Text>
            <Boton texto="Probar de nuevo" alTocar={actualizar} />
          </>
        ) : (
          <>
            <ActivityIndicator size="large" color={colores.acento} />
            {fase === 'conectando' ? <Text style={{ textAlign: 'center' }}>Buscando tus guardias… puede tardar hasta un minuto.</Text> : null}
          </>
        )}
      </View>
    );
  }
  return (
    <NavigationContainer theme={temaNavegacion}>
      <Pila.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Pila.Screen name="Inicio" component={InicioScreen} />
        <Pila.Screen name="Guardias" component={GuardiasScreen} />
        <Pila.Screen name="Guardia" component={GuardiaScreen} />
        <Pila.Screen name="Pagos" component={PagosScreen} />
        <Pila.Screen name="Permisos" component={PermisosScreen} />
        <Pila.Screen name="Configuracion" component={ConfiguracionScreen} />
      </Pila.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  // En Android las capturas y grabaciones salen en negro, y en "apps recientes" no se ve el contenido.
  usePreventScreenCapture();
  return (
    <SafeAreaProvider>
      <SesionProvider>
        <StatusBar style="light" />
        <Rutas />
      </SesionProvider>
    </SafeAreaProvider>
  );
}
