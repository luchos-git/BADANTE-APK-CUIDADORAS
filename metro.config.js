// explicación del archivo: configuración de Metro (el empaquetador de Expo).
// Se agrega "wasm" para que la versión web (solo para probar en la compu) pueda cargar expo-sqlite.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('wasm');
module.exports = config;
