// Funciones de validación compartidas por las rutas
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

const esId = (valor) => Number.isInteger(Number(valor)) && Number(valor) > 0;

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODIGO = /^[A-Za-z0-9-]{3,15}$/;
const SEMESTRE = /^\d{4}-(I|II)$/;

module.exports = { texto, esId, CORREO, CODIGO, SEMESTRE };
