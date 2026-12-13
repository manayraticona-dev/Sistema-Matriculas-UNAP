require('dotenv').config();
const express = require('express');
const cors = require('cors');
const estudiantes = require('./src/routes/estudiantes');
const cursos = require('./src/routes/cursos');
const matriculas = require('./src/routes/matriculas');
const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());


app.use('/api/estudiantes', estudiantes);
app.use('/api/cursos', cursos);
app.use('/api/matriculas', matriculas);

app.use((req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' }));
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El JSON enviado no es válido' });
  }
  console.error(error);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
module.exports = app; // Vercel usa la app exportada
