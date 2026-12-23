// Pruebas de las llamadas al servidor y de que la app no lleve claves adentro.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { crearApi } from '../services/api.js';

const con = (estado, cuerpo, extra = {}) => {
  const pedidos = [];
  const api = crearApi({
    base: 'https://servidor.test/api/', exigirHttps: true,
    credenciales: async () => ({ llave: 'LLAVE', celular: { id: 'android-id-1' } }),
    pedir: async (url, o) => { pedidos.push({ url, ...o }); return { ok: estado < 400, status: estado, text: async () => (typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo)) }; },
    ...extra
  });
  return { api, pedidos };
};

describe('api', () => {
  it('manda la llave y el celular, menos al entrar', async () => {
    const { api, pedidos } = con(200, { ok: 1 });
    await api.yo();
    await api.reingresar('482915', { id: 'x' });
    assert.equal(pedidos[0].url, 'https://servidor.test/api/cuidadora/v1/yo');
    assert.equal(pedidos[0].headers.Authorization, 'Bearer LLAVE');
    assert.equal(pedidos[0].headers['X-Dispositivo'], 'android-id-1');
    assert.equal(pedidos[1].headers.Authorization, undefined);
  });
  it('distingue pausa, falta de aviso y servidor dormido', async () => {
    await assert.rejects(con(403, { error: 'x', detalle: { bloqueada: true } }).api.yo(), (e) => e.bloqueada === true);
    await assert.rejects(con(403, { error: 'Falta el aviso' }).api.guardias('a', 'b'), (e) => !e.bloqueada && e.estado === 403);
    await assert.rejects(con(503, '<html>').api.yo(), (e) => e.sinConexion);
    await assert.rejects(con(200, '<html>portal del wifi').api.yo(), (e) => e.sinConexion);
  });
  it('no manda nada si la dirección no es https o no hay sesión', async () => {
    const { api, pedidos } = con(200, {}, { base: 'http://servidor.test/api' });
    await assert.rejects(api.yo());
    assert.equal(pedidos.length, 0);
    await assert.rejects(con(200, {}, { credenciales: async () => ({ llave: null }) }).api.yo(), (e) => e.estado === 401);
  });
});

describe('la app no lleva claves', () => {
  const codigo = ['App.js', 'index.js', ...['components', 'context', 'screens', 'services'].flatMap((d) => readdirSync(d).map((a) => join(d, a)))]
    .map((a) => [a, readFileSync(a, 'utf8')]);
  it('ningún archivo usa la clave de las directoras ni datos de la base', () => {
    for (const [archivo, texto] of codigo) assert.doesNotMatch(texto, /X-Clave-App|EXPO_PUBLIC_CLAVE|MYSQL_|clever-cloud|onrender\.com/i, archivo);
  });
  it('la única variable que entra a la APK es la dirección del servidor', () => {
    const usadas = new Set(codigo.flatMap(([, t]) => [...t.matchAll(/process\.env\.(\w+)/g)].map((m) => m[1])));
    assert.deepEqual([...usadas], ['EXPO_PUBLIC_API_URL']);
  });
});
