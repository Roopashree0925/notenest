const OFFLINE = 'Cannot reach the server. Check that the backend is running.';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`/api/notes${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    throw new Error(OFFLINE);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    const error = new Error(data?.error || OFFLINE);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  list: () => request(''),
  create: (note) => request('', { method: 'POST', body: JSON.stringify(note) }),
  update: (id, changes) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(changes) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
