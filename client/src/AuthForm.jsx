import { useState } from 'react';
import { api } from './api.js';

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const body = Object.fromEntries(new FormData(event.target));
    try {
      onLogin(await api(isNew ? '/auth/register' : '/auth/login', { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      {isNew && (
        <>
          <input name="name" placeholder="Name or organisation" required />
          <select name="role">
            <option value="donor">I want to donate food</option>
            <option value="receiver">I collect food (NGO or volunteer)</option>
          </select>
        </>
      )}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={6} required />
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{isNew ? 'Register' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  );
}
