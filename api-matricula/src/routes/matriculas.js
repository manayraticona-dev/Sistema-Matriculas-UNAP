const { Router } = require('express');
const pool = require('../db');
const { texto, esId, SEMESTRE } = require('../validar');
const router = Router();

const ESTADOS = ['Matriculado', 'Retirado', 'Aprobado', 'Desaprobado'];
const MAX_CREDITOS = 22;

const SQL_BASE = `SELECT m.id, m.estudiante_id, m.curso_id, m.semestre, m.fecha, m.estado,
                CONCAT(e.nombres, ' ', e.apellidos) AS estudiante,
                c.nombre AS curso, c.creditos
                FROM matriculas m
                INNER JOIN estudiantes e ON m.estudiante_id = e.id
                INNER JOIN cursos c ON m.curso_id = c.id`;

// Créditos que ya lleva un estudiante en un semestre (los retirados no cuentan)
async function creditosUsados(estudianteId, semestre) {
  const [filas] = await pool.execute(
    `SELECT COALESCE(SUM(c.creditos), 0) AS total
     FROM matriculas m
     INNER JOIN cursos c ON m.curso_id = c.id
     WHERE m.estudiante_id = ? AND m.semestre = ? AND m.estado <> 'Retirado'`,
    [estudianteId, semestre]
  );
  return Number(filas[0].total);
}

const mensajeLimite = (usados, creditos) =>
  `Supera el máximo de ${MAX_CREDITOS} créditos: ya tiene ${usados} y el curso suma ${creditos}`;

// GET /api/matriculas?semestre=2026-II&estudiante_id=1
router.get('/', async (req, res, next) => {
  try {
    const condiciones = [];
    const valores = [];
    if (req.query.semestre) {
      condiciones.push('m.semestre = ?');
      valores.push(String(req.query.semestre));
    }
    if (req.query.estudiante_id) {
      condiciones.push('m.estudiante_id = ?');
      valores.push(String(req.query.estudiante_id));
    }
    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    const [filas] = await pool.execute(`${SQL_BASE} ${where} ORDER BY m.id DESC`, valores);
    res.json(filas);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { estudiante_id, curso_id } = req.body || {};
    const semestre = texto(req.body?.semestre).toUpperCase();
    if (!esId(estudiante_id) || !esId(curso_id) || !semestre) {
      return res.status(400).json({ mensaje: 'Seleccione estudiante, curso y semestre académico' });
    }
    if (!SEMESTRE.test(semestre)) {
      return res.status(400).json({ mensaje: 'El semestre debe tener el formato 2026-I o 2026-II' });
    }
    const [est] = await pool.execute('SELECT id FROM estudiantes WHERE id = ?', [estudiante_id]);
    if (!est[0]) return res.status(404).json({ mensaje: 'El estudiante seleccionado no existe' });
    const [cur] = await pool.execute('SELECT id, creditos FROM cursos WHERE id = ?', [curso_id]);
    if (!cur[0]) return res.status(404).json({ mensaje: 'El curso seleccionado no existe' });

    const [repetida] = await pool.execute(
      'SELECT id FROM matriculas WHERE estudiante_id = ? AND curso_id = ? AND semestre = ?',
      [estudiante_id, curso_id, semestre]
    );
    if (repetida[0]) {
      return res.status(409).json({ mensaje: 'El estudiante ya está matriculado en este curso y semestre' });
    }

    const usados = await creditosUsados(estudiante_id, semestre);
    if (usados + cur[0].creditos > MAX_CREDITOS) {
      return res.status(409).json({ mensaje: mensajeLimite(usados, cur[0].creditos) });
    }

    const [ins] = await pool.execute(
      'INSERT INTO matriculas (estudiante_id, curso_id, semestre, estado) VALUES (?, ?, ?, ?)',
      [Number(estudiante_id), Number(curso_id), semestre, 'Matriculado']
    );
    const [nueva] = await pool.execute(`${SQL_BASE} WHERE m.id = ?`, [ins.insertId]);
    res.status(201).json(nueva[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'El estudiante ya está matriculado en este curso y semestre' });
    }
    next(error);
  }
});

router.patch('/:id/estado', async (req, res, next) => {
  try {
    const { estado } = req.body || {};
    if (!ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: `El estado debe ser: ${ESTADOS.join(', ')}` });
    }
    const [filas] = await pool.execute(`${SQL_BASE} WHERE m.id = ?`, [req.params.id]);
    const matricula = filas[0];
    if (!matricula) return res.status(404).json({ mensaje: 'Matrícula no encontrada' });

    // Al volver de "Retirado" los créditos cuentan otra vez: revisar el límite
    if (matricula.estado === 'Retirado' && estado !== 'Retirado') {
      const usados = await creditosUsados(matricula.estudiante_id, matricula.semestre);
      if (usados + matricula.creditos > MAX_CREDITOS) {
        return res.status(409).json({ mensaje: mensajeLimite(usados, matricula.creditos) });
      }
    }

    await pool.execute('UPDATE matriculas SET estado = ? WHERE id = ?', [estado, req.params.id]);
    res.json({ ...matricula, estado });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [resultado] = await pool.execute('DELETE FROM matriculas WHERE id = ?', [req.params.id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Matrícula no encontrada' });
    }
    res.status(204).send();
  } catch (error) { next(error); }
});

module.exports = router;
