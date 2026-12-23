// explicación del archivo: entrada a la app. Primera vez: código de la agencia + PIN nuevo. Celular ya registrado: solo el PIN.
import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Ayuda from '../components/Ayuda';
import { Marco } from '../components/Pantalla';
import { Boton, Campo, Tarjeta, Texto, Titulo } from '../components/ui';
import { colores, espacio } from '../components/tema';
import { useSesion } from '../context/SesionContext';

const soloNumeros = (t) => t.replace(/\D/g, '').slice(0, 6);
const conGuion = (t) => {
  const l = t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return l.length > 4 ? `${l.slice(0, 4)}-${l.slice(4)}` : l;
};

export default function IngresoScreen() {
  const { registrado, conexion, mensaje, entrarConCodigo, entrarConPin, preguntarRegistrado } = useSesion();
  const [conCodigo, setConCodigo] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [pin, setPin] = useState('');
  const [repetido, setRepetido] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const enviando = useRef(false);

  const primeraVez = conCodigo || !registrado;
  const entrar = async () => {
    if (enviando.current) return; // un doble toque gastaría el código o un intento del PIN
    setError('');
    if (primeraVez && codigo.length !== 9) return setError('El código tiene 8 letras y números, por ejemplo K7PM-3QXA.');
    if (pin.length !== 6) return setError('El PIN son 6 números.');
    if (primeraVez && pin !== repetido) return setError('Los dos PIN no son iguales. Escribilos de nuevo.');
    enviando.current = true;
    setOcupado(true);
    try {
      await (primeraVez ? entrarConCodigo(codigo, pin) : entrarConPin(pin));
    } catch (e) {
      setError(e.message);
      setPin('');
      setRepetido('');
    } finally {
      enviando.current = false;
      setOcupado(false);
    }
    return undefined;
  };

  let contenido;
  if (registrado === null) {
    contenido = conexion === 'actualizando' ? (
      <Texto>Conectando con la agencia… puede tardar hasta un minuto.</Texto>
    ) : (
      <>
        <Texto>{mensaje || 'Para entrar por primera vez hace falta internet. Fijate si tenés wifi o datos.'}</Texto>
        <Boton texto="Probar de nuevo" grande alTocar={preguntarRegistrado} estilo={{ marginTop: espacio(16) }} />
      </>
    );
  } else {
    contenido = (
      <>
        <Texto estilo={{ marginBottom: espacio(16) }}>
          {primeraVez ? 'Escribí el código que te mandó la agencia y elegí un PIN. Vas a entrar una sola vez: después la app se abre sola.'
            : 'Este celular ya está registrado a tu nombre. Escribí tu PIN para volver a entrar.'}
        </Texto>
        {primeraVez ? <Campo etiqueta="Código de la agencia" valor={codigo} alCambiar={(t) => setCodigo(conGuion(t))} placeholder="XXXX-XXXX" autoCapitalize="characters" /> : null}
        <Campo etiqueta={primeraVez ? 'Elegí un PIN de 6 números (no se lo digas a nadie)' : 'Tu PIN'} valor={pin} alCambiar={(t) => setPin(soloNumeros(t))} teclado="number-pad" secreto />
        {primeraVez ? <Campo etiqueta="Repetí el PIN" valor={repetido} alCambiar={(t) => setRepetido(soloNumeros(t))} teclado="number-pad" secreto /> : null}
        {error ? <Texto estilo={{ color: colores.rojo, marginBottom: espacio(12) }}>{error}</Texto> : null}
        <Boton texto={ocupado ? 'Entrando…' : 'Entrar'} grande desactivado={ocupado} alTocar={entrar} />
        <Ayuda estilo={{ marginTop: espacio(14), marginBottom: 0 }}>{primeraVez
          ? 'El código sirve una sola vez y para un solo celular. Si no lo tenés o no funciona, pedile otro a la agencia.'
          : 'Es el PIN que elegiste la primera vez. La agencia no lo conoce.'}</Ayuda>
        {registrado ? (
          <Boton texto={conCodigo ? 'Volver a entrar con el PIN' : 'Me olvidé el PIN: tengo un código nuevo'} variante="claro" desactivado={ocupado}
            alTocar={() => { setConCodigo(!conCodigo); setError(''); setPin(''); setRepetido(''); }} estilo={{ marginTop: espacio(14) }} />
        ) : null}
      </>
    );
  }

  return (
    <Marco>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={{ height: espacio(12) }} />
          <Titulo>Hola</Titulo>
          <Tarjeta>
            {mensaje && registrado !== null ? <Texto negrita estilo={{ marginBottom: espacio(12) }}>{mensaje}</Texto> : null}
            {contenido}
          </Tarjeta>
        </ScrollView>
      </KeyboardAvoidingView>
    </Marco>
  );
}
