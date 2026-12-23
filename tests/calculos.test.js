// Pruebas de fechas, importes y reglas del fichaje.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { avisosDe, dinero, estadoGuardia, guardiaDelMomento, horario, importeDe, pagoDe, pagosPendientes, queFichar, resumenSemana, semanaDe } from '../services/calculos.js';

const g = { id: 'g1', ingreso: '2026-12-25 20:00', salida: '2026-12-26 08:00', estado: 'activa', horas: 12, horas_dobles: 4, valor_hora: 3500 };
const a = (h, dia = 25) => new Date(2026, 11, dia, h, 0);

describe('cálculos', () => {
  it('importes, horarios y estados', () => {
    assert.equal(importeDe(g), 56000);
    assert.equal(dinero(56000.5), '$56.000,50');
    assert.equal(horario(g), '20:00 a 08:00 del sábado 26');
    assert.equal(estadoGuardia(g, a(10)), 'proxima');
    assert.equal(estadoGuardia(g, a(22)), 'activa');
    assert.equal(estadoGuardia(g, a(9, 26)), 'finalizada');
  });
  it('la semana va de lunes a domingo', () => {
    assert.deepEqual(semanaDe(new Date(2026, 11, 27)), { desde: '2026-12-21', hasta: '2026-12-27' });
    assert.deepEqual(semanaDe(new Date(2026, 11, 28)), { desde: '2026-12-28', hasta: '2027-01-03' });
    assert.deepEqual(resumenSemana([g, { ...g, id: 'g2', ingreso: '2026-12-20 08:00', salida: '2026-12-20 20:00' }], a(12, 27)), { cantidad: 1, horas: 12, importe: 56000 });
  });
});

describe('pago de cada guardia', () => {
  const fin = { ...g, pago: null };
  it('pendiente al terminar o al marcar «Me voy», y pagado cuando la agencia lo registra', () => {
    assert.equal(pagoDe(fin, [], a(22)), null);
    assert.equal(pagoDe(fin, [{ id_guardia: 'g1', tipo: 'salida', estado: 'pendiente' }], a(7, 26)), 'pendiente');
    assert.equal(pagoDe(fin, [], a(9, 26)), 'pendiente');
    assert.equal(pagoDe({ ...fin, pago: { fecha: '2026-12-26', medio: 'Efectivo', pagado_por: 'Ana' } }, [], a(9, 26)), 'pagado');
    assert.equal(pagosPendientes([fin, { ...fin, id: 'g2', pago: { fecha: '2026-12-26' } }], [], a(9, 26)).importe, 56000);
  });
  it('con un servidor viejo, que no manda el pago, no dice nada', () => assert.equal(pagoDe(g, [], a(9, 26)), null));
  it('avisa una hora antes y al terminar, sin nombrar al paciente', () => {
    const avisos = avisosDe([{ ...g, paciente: 'Rosa' }], a(10));
    assert.deepEqual(avisos.map((x) => x.date), [a(19), a(8, 26)]);
    assert.ok(!JSON.stringify(avisos).includes('Rosa'));
    assert.equal(avisosDe([g], a(22)).length, 1);
  });
});

describe('qué botón mostrar', () => {
  const entrada = [{ id_guardia: 'g1', tipo: 'entrada', estado: 'pendiente' }];
  it('"Llegué" aparece 3 horas antes y no después de terminar', () => {
    assert.equal(queFichar(g, [], a(16)), null);
    assert.equal(queFichar(g, [], a(17)), 'entrada');
    assert.equal(queFichar(g, [], a(8, 26)), null);
  });
  it('"Me voy" aparece después de llegar y aguanta un relevo atrasado', () => {
    assert.equal(queFichar(g, entrada, a(21)), 'salida');
    assert.equal(queFichar(g, entrada, a(19, 26)), 'salida');
    assert.equal(queFichar(g, entrada, a(21, 26)), null);
    assert.equal(queFichar(g, [...entrada, { id_guardia: 'g1', tipo: 'salida', estado: 'enviado' }], a(9, 26)), null);
  });
  it('un fichaje rechazado se puede volver a hacer, y vale lo que ya sabe el servidor', () => {
    assert.equal(queFichar(g, [{ ...entrada[0], estado: 'rechazado' }], a(21)), 'entrada');
    assert.equal(queFichar({ ...g, entrada_real: '2026-12-25 20:02' }, [], a(21)), 'salida');
  });
  it('con dos guardias pegadas, primero se cierra la que está abierta', () => {
    const otra = { ...g, id: 'g2', ingreso: '2026-12-26 08:00', salida: '2026-12-26 20:00' };
    assert.equal(guardiaDelMomento([g, otra], entrada, a(8, 26)).guardia.id, 'g1');
    assert.equal(guardiaDelMomento([g, otra], [...entrada, { ...entrada[0], tipo: 'salida' }], a(8, 26)).guardia.id, 'g2');
    assert.equal(guardiaDelMomento([], []), null);
  });
});
