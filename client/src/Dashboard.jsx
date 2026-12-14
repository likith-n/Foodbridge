import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import PostForm from './PostForm.jsx';
import DonationCard from './DonationCard.jsx';

export default function Dashboard({ session, onLogout }) {
  const { token, user } = session;
  const isDonor = user.role === 'donor';
  const [available, setAvailable] = useState([]);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');

  // Runs an API call and shows any failure; an expired session logs out
  const run = useCallback(
    async (task) => {
      try {
        setError('');
        await task();
        return true;
      } catch (err) {
        if (err.status === 401) onLogout();
        else setError(err.message);
        return false;
      }
    },
    [onLogout]
  );

  const load = useCallback(async () => {
    const [open, own] = await Promise.all([
      api('/donations', { token }),
      api('/donations/mine', { token }),
    ]);
    setAvailable(open);
    setMine(own);
  }, [token]);

  useEffect(() => {
    run(load);
  }, []);

  const post = (body) =>
    run(async () => {
      await api('/donations', { method: 'POST', body, token });
      await load();
    });

  async function act(id, action) {
    await run(() => api(`/donations/${id}/${action}`, { method: 'PATCH', token }));
    // Refresh even after a failure so a taken item disappears
    await load().catch(() => {});
  }

  return (
    <>
      <p className="bar">
        {user.name} ({user.role})
        <button className="link" onClick={() => run(load)}>Refresh</button>
        <button className="link" onClick={onLogout}>Log out</button>
      </p>
      {error && <p className="error" role="alert">{error}</p>}

      {isDonor && <PostForm onPost={post} />}

      {!isDonor && (
        <section>
          <h2>Available food</h2>
          {available.length === 0 && <p>Nothing available right now.</p>}
          {available.map((d) => (
            <DonationCard key={d._id} donation={d}>
              <button onClick={() => act(d._id, 'claim')}>Claim</button>
            </DonationCard>
          ))}
        </section>
      )}

      <section>
        <h2>{isDonor ? 'My donations' : 'My claims'}</h2>
        {mine.length === 0 && <p>Nothing here yet.</p>}
        {mine.map((d) => (
          <DonationCard key={d._id} donation={d}>
            {isDonor && d.status === 'available' && (
              <button onClick={() => act(d._id, 'cancel')}>Cancel</button>
            )}
            {!isDonor && d.status === 'claimed' && (
              <button onClick={() => act(d._id, 'pickup')}>Mark picked up</button>
            )}
          </DonationCard>
        ))}
      </section>
    </>
  );
}
