import { useEffect, useState } from 'react';
import { pedir } from '../api';

const vacio = { nombres: '', apellidos: '', codigo: '', correo: '' };

export default function EstudiantesPage() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      setLista(await pedir('/estudiantes'));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { cargar(); }, []);

  const limpiarAvisos = () => { setMensaje(''); setError(''); };

  const cancelar = () => { setForm(vacio); setEditandoId(null); };

  const guardar = async (e) => {
    e.preventDefault();
    limpiarAvisos();
    try {
      if (editandoId) {
        await pedir(`/estudiantes/${editandoId}`, { method: 'PUT', body: form });
        setMensaje('Estudiante actualizado');
      } else {
        await pedir('/estudiantes', { method: 'POST', body: form });
        setMensaje('Estudiante registrado correctamente');
      }
      cancelar();
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const editar = (est) => {
    limpiarAvisos();
    setEditandoId(est.id);
    setForm({ nombres: est.nombres, apellidos: est.apellidos, codigo: est.codigo, correo: est.correo });
  };

  const eliminar = async (est) => {
    if (!window.confirm(`¿Eliminar a ${est.nombres} ${est.apellidos}?`)) return;
    limpiarAvisos();
    try {
      await pedir(`/estudiantes/${est.id}`, { method: 'DELETE' });
      if (editandoId === est.id) cancelar();
      setMensaje('Estudiante eliminado');
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const campo = 'w-full rounded border border-gray-300 p-2';

  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold text-blue-900'>Registro de Estudiantes</h1>

      <form onSubmit={guardar} className='grid gap-3 rounded border bg-white p-4 sm:grid-cols-2'>
        {mensaje && <p className='rounded bg-green-100 p-2 text-green-800 sm:col-span-2'>{mensaje}</p>}
        {error && <p className='rounded bg-red-100 p-2 text-red-800 sm:col-span-2'>{error}</p>}

        <input className={campo} placeholder='Nombres' value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} />
        <input className={campo} placeholder='Apellidos' value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} />
        <input className={campo} placeholder='Código' value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} />
        <input className={campo} placeholder='Correo institucional' value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />

        <div className='flex gap-2 sm:col-span-2'>
          <button className='flex-1 rounded bg-blue-800 px-4 py-2 text-white'>
            {editandoId ? 'Guardar cambios' : 'Registrar Estudiante'}
          </button>
          {editandoId && (
            <button type='button' onClick={cancelar} className='rounded bg-gray-300 px-4 py-2'>Cancelar</button>
          )}
        </div>
      </form>

      <table className='w-full border-collapse bg-white text-left'>
        <thead className='bg-blue-900 text-white'>
          <tr>
            <th className='p-2'>Código</th>
            <th className='p-2'>Nombres y Apellidos</th>
            <th className='p-2'>Correo</th>
            <th className='p-2'>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((est) => (
            <tr key={est.id} className='border-b'>
              <td className='p-2'>{est.codigo}</td>
              <td className='p-2'>{est.nombres} {est.apellidos}</td>
              <td className='p-2'>{est.correo}</td>
              <td className='space-x-2 whitespace-nowrap p-2'>
                <button onClick={() => editar(est)} className='rounded bg-blue-600 px-2 py-1 text-sm text-white'>Editar</button>
                <button onClick={() => eliminar(est)} className='rounded bg-red-700 px-2 py-1 text-sm text-white'>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
