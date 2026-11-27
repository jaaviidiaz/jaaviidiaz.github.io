/** Diálogo accesible: foco atrapado, Escape para cerrar y foco restaurado. */
import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([tabindex="-1"]), textarea, [tabindex="0"]';

export function Modal({ title, variant = 'inventory', onClose, children }) {
  const box = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    box.current.focus();
    return () => previous?.focus?.();
  }, []);

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...box.current.querySelectorAll(FOCUSABLE)];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <section
        ref={box}
        className={`modal modal-${variant}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <header className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="close" onClick={onClose} aria-label="Cerrar">X</button>
        </header>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}
