export const getNumericId = (id) => {
  const match = String(id || '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};
