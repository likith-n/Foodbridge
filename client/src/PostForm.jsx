export default function PostForm({ onPost }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));
    // datetime-local has no time zone, so convert to ISO before sending
    const ok = await onPost({ ...data, expiresAt: new Date(data.expiresAt).toISOString() });
    if (ok) form.reset();
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>Post surplus food</h2>
      <input name="item" placeholder="What food?" maxLength={100} required />
      <input name="quantity" placeholder="Quantity, e.g. 20 plates" maxLength={50} required />
      <input name="address" placeholder="Pickup address" maxLength={200} required />
      <label>
        Safe to eat until
        <input name="expiresAt" type="datetime-local" required />
      </label>
      <button>Post</button>
    </form>
  );
}
