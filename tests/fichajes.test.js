// Pruebas de los fichajes guardados en el celular y del envío de a uno.
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { crearFichajes } from '../services/fichajes.js';

const YO = 'cuidadora-1';
let datos; let mandados; let respuesta; let f; let n;
const almacen = {
  leer: async (c) => (datos.has(c) ? JSON.parse(datos.get(c)) : null),
  guardar: async (c, v) => { datos.set(c, JSON.stringify(v)); },
  borrar: async (c) => { datos.delete(c); },
  listar: async (p) => [...datos].filter(([c]) => c.startsWith(p)).map(([, v]) => JSON.parse(v))
};
const falla = (estado) => () => { throw Object.assign(new Error(`error ${estado}`), { estado }); };

beforeEach(() => {
  datos = new Map(); mandados = []; n = 0; respuesta = () => ({ ok: true });
  f = crearFichajes({
    almacen, esperar: async () => {}, nuevoId: () => `f${n += 1}`,
    api: { fichar: async (x) => { const r = respuesta(x); mandados.push(x); return r; } },
    ubicar: async () => ({ ubicacion: 'ok', latitud: -34.6, longitud: -58.4, precision_m: 12, simulada: false })
  });
});
const anotar = (tipo, id = 'g1', momento) => f.anotar({ idCuidadora: YO, guardia: { id }, tipo, momento });

describe('fichajes', () => {
  it('guarda la hora antes de buscar la ubicación', async () => {
    let guardadoAntes;
    const lento = crearFichajes({ almacen, api: {}, nuevoId: () => 'x', ubicar: async () => { guardadoAntes = await almacen.leer('fichaje:x'); throw new Error('sin GPS'); } });
    const r = await lento.anotar({ idCuidadora: YO, guardia: { id: 'g1' }, tipo: 'entrada', momento: 1000 });
    assert.equal(guardadoAntes.momento, 1000);
    assert.equal(r.ubicacion, 'sin-senial');
    assert.equal(r.estado, 'pendiente');
  });
  it('un doble toque no anota dos veces', async () => {
    await anotar('entrada'); await anotar('entrada');
    assert.equal((await f.listar(YO)).length, 1);
  });
  it('manda de a uno, en orden, y no manda datos de más', async () => {
    await anotar('entrada', 'g1', 1000); await anotar('salida', 'g1', 2000);
    assert.equal(await f.enviar(YO), 2);
    assert.deepEqual(mandados.map((x) => x.momento), [1000, 2000]);
    assert.deepEqual(Object.keys(mandados[0]).sort(), ['id', 'id_guardia', 'latitud', 'longitud', 'momento', 'precision_m', 'simulada', 'tipo', 'ubicacion']);
    assert.equal(await f.enviar(YO), 0);
  });
  it('sin internet queda pendiente, conserva la hora y sale después', async () => {
    await anotar('entrada', 'g1', 1000); await anotar('entrada', 'g2', 2000);
    respuesta = falla(0);
    await assert.rejects(f.enviar(YO));
    assert.equal(mandados.length, 0);
    respuesta = () => ({});
    assert.equal(await f.enviar(YO), 2);
    assert.equal(mandados[0].momento, 1000);
  });
  it('si la ruta falta o la sesión se cerró, no se pierde nada', async () => {
    await anotar('entrada');
    for (const estado of [401, 403, 404, 429, 500, 503]) {
      respuesta = falla(estado);
      await assert.rejects(f.enviar(YO));
      assert.equal((await f.listar(YO))[0].estado, 'pendiente', `con ${estado}`);
    }
  });
  it('uno que el servidor no acepta no frena a los demás', async () => {
    await anotar('entrada', 'g1', 1000); await anotar('entrada', 'g2', 2000);
    respuesta = (x) => (x.id_guardia === 'g1' ? falla(400)() : {});
    assert.equal(await f.enviar(YO), 1);
    assert.deepEqual((await f.listar(YO)).map((x) => x.estado), ['rechazado', 'enviado']);
  });
  it('dos envíos a la vez no duplican', async () => {
    await anotar('entrada');
    await Promise.all([f.enviar(YO), f.enviar(YO)]);
    assert.equal(mandados.length, 1);
  });
  it('si la app se cerró buscando la ubicación, se manda igual', async () => {
    datos.set('fichaje:z', JSON.stringify({ id: 'z', id_cuidadora: YO, id_guardia: 'g1', tipo: 'entrada', momento: 1000, estado: 'pendiente', ubicacion: 'buscando' }));
    assert.equal(await f.enviar(YO, { ahora: 30_000 }), 0);
    assert.equal(await f.enviar(YO, { ahora: 90_000 }), 1);
    assert.equal(mandados[0].ubicacion, 'sin-senial');
  });
  it('no manda los de otra cuenta y limpia solo los viejos ya enviados', async () => {
    datos.set('fichaje:o', JSON.stringify({ id: 'o', id_cuidadora: 'otra', momento: 1, estado: 'pendiente', ubicacion: 'ok' }));
    datos.set('fichaje:v', JSON.stringify({ id: 'v', id_cuidadora: YO, momento: 1, estado: 'enviado', ubicacion: 'ok' }));
    assert.equal(await f.enviar(YO), 0);
    await f.limpiar();
    assert.deepEqual([...datos.keys()], ['fichaje:o']);
  });
});
