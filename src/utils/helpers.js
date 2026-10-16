
export const getNumericId = (id) => {
  const match = String(id || '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

// O servidor devolve a foto como caminho relativo (/api/photo/ID); o navegador
// faz o cache da imagem em vez de trafegar base64 dentro de cada linha da API.
export const resolvePhoto = (apiBase, foto) =>
  foto && foto.startsWith('/api/') ? `${apiBase}${foto}` : foto || null;

export const photoUrl = (apiBase, cadastroId) =>
  cadastroId ? `${apiBase}/api/photo/${encodeURIComponent(String(cadastroId).trim())}` : null;
