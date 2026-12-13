import { useEffect, useState } from 'react';
import { pedir } from '../api';

const SEMESTRES = ['2026-I', '2026-II', '2027-I'];
const MAX_CREDITOS = 22;
const COLORES = {
  Matriculado: 'bg-blue-100 text-blue-800',
  Retirado: 'bg-gray-200 text-gray-700',
  Aprobado: 'bg-green-100 text-green-800',
  Desaprobado: 'bg-red-100 text-red-800',
};

export default function MatriculasPage() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [estudianteId, setEstudianteId] = useState('');
  const [cursoId, setCursoId] = useState('');
  const [semestre, setSemestre] = useState('2026-II');
  const [filtroSemestre, setFiltroSemestre] = useState('');
  const [filtroEstudiante, setFiltroEstudiante] = useState('');
  const [creditos, setCreditos] = useState(0);
  const [version, setVersion] = useState(0); // al cambiar, se vuelven a pedir los datos
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const recargar = () => setVersion((v) => v + 1);
  const limpiarAvisos = () => { setMensaje(''); setError(''); };

  // Listas para los desplegables
  useEffect(() => {
    Promise.all([pedir('/estudiantes'), pedir('/cursos')])
      .then(([est, cur]) => { setEstudiantes(est); setCursos(cur); })
      .catch((err) => setError(err.message));
  }, []);

  // Tabla, según los filtros
  useEffect(() => {
    const params = new URLSearchParams();
    if (filtroSemestre) params.set('semestre', filtroSemestre);
    if (filtroEstudiante) params.set('estudiante_id', filtroEstudiante);
    pedir(`/matriculas?${params}`)
      .then(setMatriculas)
      .catch((err) => setError(err.message));
  }, [filtroSemestre, filtroEstudiante, version]);

  // Créditos que ya lleva el estudiante elegido en el semestre elegido
  useEffect(() => {
    setCreditos(0);
    if (!estudianteId) return;
    pedir(`/matriculas?${new URLSearchParams({ estudiante_id: estudianteId, semestre })}`)
      .then((filas) => setCreditos(
        filas.filter((m) => m.estado !== 'Retirado').reduce((suma, m) => suma + m.creditos, 0)
      ))
      .catch((err) => setError(err.message));
  }, [estudianteId, semestre, version]);

  const registrarMatricula = async (e) => {
    e.preventDefault();
    limpiarAvisos();
    try {
      await pedir('/matriculas', {
        method: 'POST',
        body: { estudiante_id: estudianteId, curso_id: cursoId, semestre },
      });
      setCursoId('');
      setMensaje('Matrícula registrada correctamente');
      recargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const cambiarEstado = async (id, estado) => {
    limpiarAvisos();
    try {
      await pedir(`/matriculas/${id}/estado`, { method: 'PATCH', body: { estado } });
      setMensaje(`Estado cambiado a ${estado}`);
      recargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminarMatricula = async (id) => {
    if (!window.confirm('¿Eliminar esta matrícula?')) return;
    limpiarAvisos();
    try {
      await pedir(`/matriculas/${id}`, { method: 'DELETE' });
      setMensaje('Matrícula eliminada');
      recargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const campo = 'w-full rounded border border-gray-300 bg-gray-100 p-2';

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-gray-900'>Matrícula de estudiantes</h1>
        <p className='text-sm text-gray-600'>Universidad · Gestión académica</p>
      </div>

      <form onSubmit={registrarMatricula} className='space-y-3 rounded border bg-white p-4'>
        <h2 className='text-lg font-semibold text-gray-900'>Registrar matrícula</h2>
        {mensaje && <p className='rounded bg-green-100 p-2 text-green-800'>{mensaje}</p>}
        {error && <p className='rounded bg-red-100 p-2 text-red-800'>{error}</p>}

        <div>
          <label className='mb-1 block text-sm font-medium'>Estudiante</label>
          <select className={campo} value={estudianteId} onChange={(e) => setEstudianteId(e.target.value)}>
            <option value=''>Seleccione un estudiante</option>
            {estudiantes.map((e) => (
              <option key={e.id} value={e.id}>{e.nombres} {e.apellidos}</option>
            ))}
          </select>
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium'>Curso</label>
          <select className={campo} value={cursoId} onChange={(e) => setCursoId(e.target.value)}>
            <option value=''>Seleccione un curso</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre} ({c.creditos} créditos)</option>
            ))}
          </select>
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium'>Semestre académico</label>
          <select className={campo} value={semestre} onChange={(e) => setSemestre(e.target.value)}>
            {SEMESTRES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {estudianteId && (
          <p className='text-sm text-gray-600'>
            Créditos en {semestre}: <strong>{creditos} de {MAX_CREDITOS}</strong>
          </p>
        )}

        <button className='w-full rounded bg-blue-600 py-2 text-white'>
          Registrar matrícula
        </button>
      </form>

      <div className='rounded border bg-white p-4'>
        <h2 className='mb-3 text-lg font-semibold text-gray-900'>Matrículas registradas</h2>

        <div className='mb-3 grid gap-3 sm:grid-cols-2'>
          <select className={campo} value={filtroSemestre} onChange={(e) => setFiltroSemestre(e.target.value)}>
            <option value=''>Todos los semestres</option>
            {SEMESTRES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className={campo} value={filtroEstudiante} onChange={(e) => setFiltroEstudiante(e.target.value)}>
            <option value=''>Todos los estudiantes</option>
            {estudiantes.map((e) => (
              <option key={e.id} value={e.id}>{e.nombres} {e.apellidos}</option>
            ))}
          </select>
        </div>

        <table className='w-full border-collapse text-left'>
          <thead>
            <tr className='border-b text-sm text-gray-700'>
              <th className='p-2'>Estudiante</th>
              <th className='p-2'>Curso</th>
              <th className='p-2'>Semestre</th>
              <th className='p-2'>Estado</th>
              <th className='p-2'>Acción</th>
            </tr>
          </thead>
          <tbody>
            {matriculas.map((m) => (
              <tr key={m.id} className='border-b'>
                <td className='p-2'>{m.estudiante}</td>
                <td className='p-2'>{m.curso}</td>
                <td className='p-2'>{m.semestre}</td>
                <td className='p-2'>
                  <select
                    className={`rounded p-1 text-sm ${COLORES[m.estado]}`}
                    value={m.estado}
                    onChange={(e) => cambiarEstado(m.id, e.target.value)}
                  >
                    {Object.keys(COLORES).map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                  </select>
                </td>
                <td className='p-2'>
                  <button
                    onClick={() => eliminarMatricula(m.id)}
                    className='rounded bg-red-700 px-2 py-1 text-sm text-white'
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {matriculas.length === 0 && <p className='p-2 text-sm text-gray-500'>No hay matrículas para mostrar.</p>}
      </div>
    </div>
  );
}
