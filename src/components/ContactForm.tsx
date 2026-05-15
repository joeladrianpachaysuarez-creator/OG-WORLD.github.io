import { useState, type FormEvent } from 'react';

interface FormState {
  nombre: string;
  email: string;
  telefono: string;
  negocio: string;
  mensaje: string;
}

const INIT: FormState = { nombre: '', email: '', telefono: '', negocio: '', mensaje: '' };

export default function ContactForm({ compact = false }: { compact?: boolean }) {
  const [form, setForm] = useState<FormState>(INIT);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('https://formsubmit.co/ajax/joeladrianpachaysuarez@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, _captcha: 'false', _subject: 'Nuevo contacto OG WORLD' }),
      });
      if (res.ok) { setStatus('ok'); setForm(INIT); }
      else setStatus('err');
    } catch {
      setStatus('err');
    }
  }

  const nombreInput = <input className="cf-input" type="text" placeholder="Tu nombre *" value={form.nombre} onChange={set('nombre')} required />;
  const telInput    = <input className="cf-input" type="tel" placeholder="WhatsApp / Teléfono" value={form.telefono} onChange={set('telefono')} />;

  return (
    <form className="contact-form" onSubmit={submit}>
      {compact ? nombreInput : <div className="cf-row">{nombreInput}{telInput}</div>}
      <input className="cf-input" type="email" placeholder="Correo electrónico *" value={form.email} onChange={set('email')} required />
      {compact && telInput}
      <input className="cf-input" type="text" placeholder="¿Cuál es tu negocio?" value={form.negocio} onChange={set('negocio')} />
      <textarea className="cf-input" placeholder={compact ? '¿Qué necesitas? *' : 'Cuéntanos qué necesitas... *'} value={form.mensaje} onChange={set('mensaje')} required />
      <button className="cf-btn" type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Enviando...' : 'Enviar mensaje →'}
      </button>
      {status === 'ok' && <p className="cf-msg ok">✓ Mensaje enviado. Te contactamos en menos de 2 horas.</p>}
      {status === 'err' && <p className="cf-msg err">Error al enviar. Escríbenos por WhatsApp.</p>}
    </form>
  );
}
