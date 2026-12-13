import { useEffect, useState } from 'react';
import { pedir } from '../api';

const vacio = { nombre: '', codigo: '', creditos: '' };

export default function CursosPage() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      setLista(await pedir('/cursos'));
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
        await pedir(`/cursos/${editandoId}`, { method: 'PUT', body: form });
        setMensaje('Curso actualizado');
      } else {
        await pedir('/cursos', { method: 'POST', body: form });
        setMensaje('Curso registrado correctamente');
      }
      cancelar();
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const editar = (c) => {
    limpiarAvisos();
    setEditandoId(c.id);
    setForm({ nombre: c.nombre, codigo: c.codigo, creditos: String(c.creditos) });
  };

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar el curso ${c.nombre}?`)) return;
    limpiarAvisos();
    try {
      await pedir(`/cursos/${c.id}`, { method: 'DELETE' });
      if (editandoId === c.id) cancelar();
      setMensaje('Curso eliminado');
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const campo = 'w-full rounded border border-gray-300 p-2';

  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold text-blue-900'>Registro de Cursos</h1>

      <form onSubmit={guardar} className='grid gap-3 rounded border bg-white p-4 sm:grid-cols-3'>
        {mensaje && <p className='rounded bg-green-100 p-2 text-green-800 sm:col-span-3'>{mensaje}</p>}
        {error && <p className='rounded bg-red-100 p-2 text-red-800 sm:col-span-3'>{error}</p>}

        <input className={campo} placeholder='Código (Ej. SIS-201)' value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} />
        <input className={campo} placeholder='Nombre del curso' value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
        <input className={campo} type='number' min='1' max='22' placeholder='Créditos' value={form.creditos} onChange={(e) => setForm({ ...form, creditos: e.target.value })} />

        <div className='flex gap-2 sm:col-span-3'>
          <button className='flex-1 rounded bg-blue-800 px-4 py-2 text-white'>
            {editandoId ? 'Guardar cambios' : 'Registrar Curso'}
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
            <th className='p-2'>Nombre del curso</th>
            <th className='p-2'>Créditos</th>
            <th className='p-2'>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((c) => (
            <tr key={c.id} className='border-b'>
              <td className='p-2'>{c.codigo}</td>
              <td className='p-2'>{c.nombre}</td>
              <td className='p-2'>{c.creditos}</td>
              <td className='space-x-2 whitespace-nowrap p-2'>
                <button onClick={() => editar(c)} className='rounded bg-blue-600 px-2 py-1 text-sm text-white'>Editar</button>
                <button onClick={() => eliminar(c)} className='rounded bg-red-700 px-2 py-1 text-sm text-white'>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
