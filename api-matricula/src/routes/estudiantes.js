const { Router } = require('express');
const pool = require('../db');
const { texto, CORREO, CODIGO } = require('../validar');
const router = Router();

// Limpia los datos y devuelve { error } si algo está mal
function leerEstudiante(body = {}) {
  const nombres = texto(body.nombres);
  const apellidos = texto(body.apellidos);
  const codigo = texto(body.codigo);
  const correo = texto(body.correo).toLowerCase();

  if (!nombres || !apellidos || !codigo || !correo) {
    return { error: 'Todos los campos del estudiante son obligatorios' };
  }
  if (nombres.length < 2 || nombres.length > 80 || apellidos.length < 2 || apellidos.length > 80) {
    return { error: 'Nombres y apellidos deben tener entre 2 y 80 caracteres' };
  }
  if (!CODIGO.test(codigo)) {
    return { error: 'El código debe tener de 3 a 15 letras, números o guiones' };
  }
  if (!CORREO.test(correo) || correo.length > 100) {
    return { error: 'El correo no tiene un formato válido' };
  }
  return { datos: [nombres, apellidos, codigo, correo] };
}

const DUPLICADO = 'El código o correo del estudiante ya está registrado';

router.get('/', async (req, res, next) => {
  try {
    const [filas] = await pool.execute(
      'SELECT id, nombres, apellidos, codigo, correo FROM estudiantes ORDER BY id DESC'
    );
    res.json(filas);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { error, datos } = leerEstudiante(req.body);
    if (error) return res.status(400).json({ mensaje: error });
    const [resInsert] = await pool.execute(
      'INSERT INTO estudiantes (nombres, apellidos, codigo, correo) VALUES (?, ?, ?, ?)',
      datos
    );
    const [nuevo] = await pool.execute('SELECT * FROM estudiantes WHERE id = ?', [resInsert.insertId]);
    res.status(201).json(nuevo[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: DUPLICADO });
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { error, datos } = leerEstudiante(req.body);
    if (error) return res.status(400).json({ mensaje: error });
    const [resultado] = await pool.execute(
      'UPDATE estudiantes SET nombres = ?, apellidos = ?, codigo = ?, correo = ? WHERE id = ?',
      [...datos, req.params.id]
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
    }
    const [actual] = await pool.execute('SELECT * FROM estudiantes WHERE id = ?', [req.params.id]);
    res.json(actual[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: DUPLICADO });
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [resultado] = await pool.execute('DELETE FROM estudiantes WHERE id = ?', [req.params.id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
    }
    res.status(204).send();
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ mensaje: 'No se puede eliminar: el estudiante tiene matrículas' });
    }
    next(error);
  }
});

module.exports = router;
