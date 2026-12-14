import { useState } from 'react';
import AuthForm from './AuthForm.jsx';
import Dashboard from './Dashboard.jsx';

const saved = () => JSON.parse(localStorage.getItem('session') || 'null');

export default function App() {
  const [session, setSession] = useState(saved);

  function login(next) {
    localStorage.setItem('session', JSON.stringify(next));
    setSession(next);
  }

  function logout() {
    localStorage.removeItem('session');
    setSession(null);
  }

  return (
    <main>
      <h1>FoodBridge</h1>
      {session ? (
        <Dashboard session={session} onLogout={logout} />
      ) : (
        <AuthForm onLogin={login} />
      )}
    </main>
  );
}
