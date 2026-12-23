// explicación del archivo: lo que la app guarda en el celular (guardias, pagos y fichajes), en una base CIFRADA.
// La contraseña de la base se inventa sola la primera vez y queda en el llavero del celular (services/llavero.js):
// copiar el archivo de la base a otra computadora no sirve de nada. En Expo Go no hay cifrado, solo en la APK.
// La versión web (almacen.web.js) es únicamente para probar en la compu.
import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { llavero } from './llavero.js';

const ARCHIVO = 'cuidadoras.db';
const TABLA = 'CREATE TABLE IF NOT EXISTS datos (clave TEXT PRIMARY KEY NOT NULL, valor TEXT NOT NULL)';

const contraseniaDeLaBase = async () => {
  let c = await llavero.leer('base');
  if (!c) {
    c = Array.from(Crypto.getRandomBytes(32), (b) => b.toString(16).padStart(2, '0')).join('');
    await llavero.guardar('base', c);
  }
  return c;
};

const abrir = async () => {
  const contrasenia = await contraseniaDeLaBase();
  const conectar = async () => {
    const db = await SQLite.openDatabaseAsync(ARCHIVO);
    try {
      await db.execAsync(`PRAGMA key = "x'${contrasenia}'"`);
      await db.execAsync(TABLA);
      return db;
    } catch (error) {
      await db.closeAsync().catch(() => {});
      throw error;
    }
  };
  try {
    return await conectar();
  } catch (error) {
    // La base no se puede leer con esta contraseña (el celular perdió el llavero): no hay forma de recuperarla.
    // Solo en ese caso se empieza una nueva; ante cualquier otro error no se borra nada.
    if (!/not a database|NOTADB/i.test(String(error?.message))) throw error;
    await SQLite.deleteDatabaseAsync(ARCHIVO);
    return conectar();
  }
};

let conexion = null;
const base = () => {
  conexion ??= abrir().catch((e) => { conexion = null; throw e; });
  return conexion;
};

export const almacen = {
  async leer(clave) {
    const fila = await (await base()).getFirstAsync('SELECT valor FROM datos WHERE clave = ?', [clave]);
    return fila ? JSON.parse(fila.valor) : null;
  },
  async guardar(clave, valor) {
    await (await base()).runAsync('INSERT INTO datos (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', [clave, JSON.stringify(valor)]);
  },
  async borrar(clave) {
    await (await base()).runAsync('DELETE FROM datos WHERE clave = ?', [clave]);
  },
  // Todos los valores cuya clave empieza con ese texto.
  async listar(prefijo) {
    const filas = await (await base()).getAllAsync('SELECT valor FROM datos WHERE substr(clave, 1, ?) = ?', [prefijo.length, prefijo]);
    return filas.map((f) => JSON.parse(f.valor));
  }
};
