import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import EstudiantesPage from './pages/EstudiantesPage';
import CursosPage from './pages/CursosPage';
import MatriculasPage from './pages/MatriculasPage';

export default function App() {
  const link = ({ isActive }) => (isActive ? 'rounded bg-blue-700 px-3 py-1' : 'px-3 py-1');
  return (
    <BrowserRouter>
      <div className='min-h-screen bg-gray-100'>
        <nav className='bg-blue-950 p-4 text-white'>
          <div className='mx-auto flex max-w-4xl items-center justify-between'>
            <strong>Sistema de Matrícula</strong>
            <div className='flex gap-3'>
              <NavLink to='/estudiantes' className={link}>Estudiantes</NavLink>
              <NavLink to='/cursos' className={link}>Cursos</NavLink>
              <NavLink to='/matriculas' className={link}>Matrículas</NavLink>
            </div>
          </div>
        </nav>
        <main className='mx-auto max-w-4xl p-6'>
          <Routes>
            <Route path='/' element={<Navigate to='/matriculas' replace />} />
            <Route path='/estudiantes' element={<EstudiantesPage />} />
            <Route path='/cursos' element={<CursosPage />} />
            <Route path='/matriculas' element={<MatriculasPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}