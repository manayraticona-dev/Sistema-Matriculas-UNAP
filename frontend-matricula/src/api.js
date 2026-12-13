const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Hace la petición y lanza un Error con el mensaje de la API si algo falla
export async function pedir(ruta, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${API}${ruta}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con la API. ¿Está encendida?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.mensaje || `Error ${res.status}`);
  return data;
}
