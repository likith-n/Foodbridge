const LABELS = { available: 'Available', claimed: 'Claimed', picked_up: 'Picked up', cancelled: 'Cancelled' };

export default function DonationCard({ donation, children }) {
  const expired = donation.status === 'available' && new Date(donation.expiresAt) < new Date();

  return (
    <article className="card">
      <div>
        <strong>{donation.item}</strong> · {donation.quantity}
      </div>
      <div>{donation.address}</div>
      <div>Safe until {new Date(donation.expiresAt).toLocaleString()}</div>
      {donation.donor?.name && <div>From {donation.donor.name}</div>}
      {donation.claimedBy?.name && <div>Claimed by {donation.claimedBy.name}</div>}
      <span className="status">{expired ? 'Expired' : LABELS[donation.status]}</span>
      {children}
    </article>
  );
}
