const { Router } = require('express');
const pool = require('../db');
const { texto, CODIGO } = require('../validar');
const router = Router();

function leerCurso(body = {}) {
  const nombre = texto(body.nombre);
  const codigo = texto(body.codigo).toUpperCase();
  const creditos = Number(body.creditos);

  if (!nombre || !codigo || !Number.isInteger(creditos) || creditos < 1 || creditos > 22) {
    return { error: 'Nombre, código y créditos (entero de 1 a 22) son obligatorios' };
  }
  if (nombre.length < 3 || nombre.length > 100) {
    return { error: 'El nombre del curso debe tener entre 3 y 100 caracteres' };
  }
  if (!CODIGO.test(codigo)) {
    return { error: 'El código debe tener de 3 a 15 letras, números o guiones (Ej. SIS-201)' };
  }
  return { datos: [nombre, codigo, creditos] };
}

const DUPLICADO = 'Ya existe un curso con ese código';

router.get('/', async (req, res, next) => {
  try {
    const [filas] = await pool.execute(
      'SELECT id, nombre, codigo, creditos FROM cursos ORDER BY id DESC'
    );
    res.json(filas);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { error, datos } = leerCurso(req.body);
    if (error) return res.status(400).json({ mensaje: error });
    const [resInsert] = await pool.execute(
      'INSERT INTO cursos (nombre, codigo, creditos) VALUES (?, ?, ?)',
      datos
    );
    const [nuevo] = await pool.execute('SELECT * FROM cursos WHERE id = ?', [resInsert.insertId]);
    res.status(201).json(nuevo[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: DUPLICADO });
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { error, datos } = leerCurso(req.body);
    if (error) return res.status(400).json({ mensaje: error });
    const [resultado] = await pool.execute(
      'UPDATE cursos SET nombre = ?, codigo = ?, creditos = ? WHERE id = ?',
      [...datos, req.params.id]
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Curso no encontrado' });
    }
    const [actual] = await pool.execute('SELECT * FROM cursos WHERE id = ?', [req.params.id]);
    res.json(actual[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: DUPLICADO });
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [resultado] = await pool.execute('DELETE FROM cursos WHERE id = ?', [req.params.id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Curso no encontrado' });
    }
    res.status(204).send();
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ mensaje: 'No se puede eliminar: el curso tiene matrículas' });
    }
    next(error);
  }
});

module.exports = router;
