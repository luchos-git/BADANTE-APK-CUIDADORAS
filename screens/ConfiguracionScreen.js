// explicación del archivo: tamaño de letra, modo claro u oscuro, notas de ayuda, datos propios, versión y retiro del consentimiento
import React, { useState } from 'react';
import Ayuda from '../components/Ayuda';
import Pantalla, { textoEstado } from '../components/Pantalla';
import { Boton, Fila, ModalConfirmar, Tarjeta, Texto, Titulo } from '../components/ui';
import { AYUDAS, MODOS, TAMANIOS, colores, espacio, guardarPreferencias, letra, preferencias } from '../components/tema';
import { useSesion } from '../context/SesionContext';
import { infoVersion } from '../services/actualizaciones.js';

const Opciones = ({ titulo, lista, elegida, alElegir }) => (
  <>
    <Texto negrita estilo={{ marginTop: espacio(10), marginBottom: espacio(8) }}>{titulo}</Texto>
    <Fila separar={false}>
      {lista.map((o) => <Boton key={o.valor} texto={o.texto} chico variante={o.valor === elegida ? 'oscuro' : 'claro'} alTocar={() => o.valor !== elegida && alElegir(o.valor)} />)}
    </Fila>
  </>
);

export default function ConfiguracionScreen({ navigation }) {
  const sesion = useSesion();
  const [pregunta, setPregunta] = useState(false);
  const [error, setError] = useState('');
  const retirar = async () => {
    setPregunta(false);
    try { await sesion.retirarConsentimiento(); } catch (e) { setError(e.message); }
  };
  return (
    <Pantalla>
      <Titulo>Configuración</Titulo>
      <Tarjeta>
        <Texto negrita estilo={{ fontSize: letra(18) }}>Cómo se ve la app</Texto>
        <Opciones titulo="Tamaño de letra" lista={TAMANIOS} elegida={preferencias.tamanio} alElegir={(tamanio) => guardarPreferencias({ tamanio })} />
        <Opciones titulo="Colores" lista={MODOS} elegida={preferencias.modo} alElegir={(modo) => guardarPreferencias({ modo })} />
        <Opciones titulo="Notas de ayuda en cada pantalla" lista={AYUDAS} elegida={preferencias.ayudas} alElegir={(ayudas) => guardarPreferencias({ ayudas })} />
        <Ayuda estilo={{ marginBottom: 0 }}>Al cambiar algo, la app se vuelve a abrir sola. No se pierde nada.</Ayuda>
      </Tarjeta>
      <Tarjeta>
        <Texto negrita estilo={{ fontSize: letra(18) }}>Tus datos</Texto>
        <Texto>{sesion.perfil?.nombre_completo}</Texto>
        <Texto>Teléfono: {sesion.perfil?.telefono || 'sin cargar'}</Texto>
        <Texto chico estilo={{ marginTop: 6 }}>Si algo está mal, pedile a la agencia que lo corrija.</Texto>
        <Boton texto="Permisos del celular" chico alTocar={() => navigation.navigate('Permisos')} estilo={{ marginTop: espacio(12), alignSelf: 'flex-start' }} />
      </Tarjeta>
      <Tarjeta>
        <Texto negrita estilo={{ fontSize: letra(18) }}>Privacidad</Texto>
        <Texto>Aceptaste que la agencia use tus datos para organizar las guardias. Lo podés retirar cuando quieras.</Texto>
        <Ayuda>La ubicación se guarda solo al tocar «Llegué» o «Me voy». En los informes van tus días, horas, pacientes, localidad y pagos, no la ubicación.</Ayuda>
        {sesion.sinEnviar ? <Texto estilo={{ marginTop: 6 }}>Ojo: tenés {sesion.sinEnviar} anotaciones sin enviar.</Texto> : null}
        {error ? <Texto estilo={{ color: colores.rojo, marginTop: 6 }}>{error}</Texto> : null}
        <Boton texto="Retirar mi consentimiento" chico variante="rojo" alTocar={() => setPregunta(true)} estilo={{ marginTop: espacio(12), alignSelf: 'flex-start' }} />
      </Tarjeta>
      <Texto chico>{textoEstado(sesion)}</Texto>
      <Texto chico>{infoVersion().texto}</Texto>
      <ModalConfirmar visible={pregunta} titulo="Retirar el consentimiento" textoSi="Sí, retirarlo"
        mensaje="Se cierra la sesión y no vas a poder ver tus guardias en la app. Tu trabajo y tus pagos no cambian. Para volver, entrás con tu PIN y aceptás de nuevo."
        alCerrar={() => setPregunta(false)} alConfirmar={retirar} />
    </Pantalla>
  );
}
