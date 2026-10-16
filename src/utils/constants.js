// Valor de cada coca (em reais). Altere aqui para refletir em toda a interface.
// O servidor usa o mesmo valor ao registrar novas cocas (server/index.js).
export const COCA_PRICE = 14;

const formatterCache = new Map();

export const formatBRL = (value, locale = 'pt-BR') => {
  let fmt = formatterCache.get(locale);
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' });
    formatterCache.set(locale, fmt);
  }
  return fmt.format(value);
};
