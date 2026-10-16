import React, { memo, useState } from 'react';

// Avatar com foto (carregada sob demanda e cacheada pelo navegador) ou inicial do nome.
export const Avatar = memo(({ name, src }) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        className="mini-avatar-img"
        loading="lazy"
        decoding="async"
        width="32"
        height="32"
        onError={() => setFailed(true)}
      />
    );
  }
  return <div className="mini-avatar" aria-hidden="true">{(name || '?').charAt(0)}</div>;
});
