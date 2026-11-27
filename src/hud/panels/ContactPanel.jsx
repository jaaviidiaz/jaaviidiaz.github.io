/**
 * Contacto. Con VITE_CONTACT_ENDPOINT definido, el formulario envía un POST;
 * sin él, abre la app de correo del visitante con el mensaje preparado.
 */
import { useState } from 'react';
import { PROFILE } from '../../config/profile.js';

const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT;

export function ContactPanel({ portfolio }) {
  const [status, setStatus] = useState('idle');
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // trampa para bots

    if (!ENDPOINT) {
      const subject = encodeURIComponent(`Contacto desde el portfolio: ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`);
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
      setStatus('mailto');
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: data.name, email: data.email, message: data.message }),
      });
      if (!response.ok) throw new Error();
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="stack">
      <ul className="links">
        <li><a className="btn" href={portfolio.user.url} target="_blank" rel="noreferrer">GitHub</a></li>
        <li><a className="btn" href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
        <li><a className="btn" href={`mailto:${PROFILE.email}`}>Correo</a></li>
      </ul>
      <p className="email">
        <span>{PROFILE.email}</span>
        <button type="button" className="btn btn-small" onClick={copyEmail}>
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </p>

      <h3>Mensaje rápido</h3>
      <form onSubmit={submit} className="stack">
        <label>
          Nombre
          <input name="name" autoComplete="name" required maxLength={80} />
        </label>
        <label>
          Tu correo
          <input name="email" type="email" autoComplete="email" required maxLength={120} />
        </label>
        <label>
          Mensaje
          <textarea name="message" rows={4} required minLength={10} maxLength={1500} />
        </label>
        <input name="website" tabIndex={-1} autoComplete="off" className="honeypot" aria-hidden="true" />
        <div className="actions">
          <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
            {ENDPOINT ? (status === 'sending' ? 'Enviando...' : 'Enviar mensaje') : 'Preparar correo'}
          </button>
        </div>
        <p role="status" className="notice" hidden={!['mailto', 'sent', 'error'].includes(status)}>
          {status === 'mailto' && 'Revisa tu app de correo y pulsa enviar. Si no se ha abierto, copia la dirección de arriba.'}
          {status === 'sent' && 'Mensaje enviado. Gracias por escribir.'}
          {status === 'error' && `No se ha podido enviar. Inténtalo de nuevo o escribe a ${PROFILE.email}.`}
        </p>
      </form>
    </div>
  );
}
