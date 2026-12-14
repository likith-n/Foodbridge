const router = require('express').Router();
const Donation = require('../models/Donation');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);

// Food that can still be claimed, most urgent first
router.get('/', async (req, res) => {
  const donations = await Donation.find({ status: 'available', expiresAt: { $gt: new Date() } })
    .sort({ expiresAt: 1 })
    .populate('donor', 'name');
  res.json(donations);
});

// A donor sees what they posted, a receiver sees what they claimed
router.get('/mine', async (req, res) => {
  const field = req.user.role === 'donor' ? 'donor' : 'claimedBy';
  const donations = await Donation.find({ [field]: req.user.id })
    .sort({ createdAt: -1 })
    .populate('donor', 'name')
    .populate('claimedBy', 'name');
  res.json(donations);
});

router.post('/', requireRole('donor'), async (req, res) => {
  const { item, quantity, address, expiresAt } = req.body || {};
  if (!(new Date(expiresAt) > new Date())) {
    return res.status(400).json({ message: '"Safe until" must be a future time' });
  }
  const donation = await Donation.create({ item, quantity, address, expiresAt, donor: req.user.id });
  res.status(201).json(donation);
});

// The filter and the update run as one atomic operation,
// so two receivers can never both claim the same donation
router.patch('/:id/claim', requireRole('receiver'), async (req, res) => {
  const donation = await Donation.findOneAndUpdate(
    { _id: req.params.id, status: 'available', expiresAt: { $gt: new Date() } },
    { status: 'claimed', claimedBy: req.user.id },
    { new: true }
  );
  if (!donation) return res.status(409).json({ message: 'This food is no longer available' });
  res.json(donation);
});

router.patch('/:id/pickup', requireRole('receiver'), async (req, res) => {
  const donation = await Donation.findOneAndUpdate(
    { _id: req.params.id, status: 'claimed', claimedBy: req.user.id },
    { status: 'picked_up' },
    { new: true }
  );
  if (!donation) return res.status(409).json({ message: 'You have no active claim on this food' });
  res.json(donation);
});

// A donor may cancel their own available donation.
router.patch('/:id/cancel', requireRole('donor'), async (req, res) => {
  const donation = await Donation.findOneAndUpdate(
    { _id: req.params.id, donor: req.user.id, status: 'available' },
    { status: 'cancelled' },
    { new: true }
  );
  if (!donation) return res.status(409).json({ message: 'This food is no longer available or already claimed' });
  res.json(donation);
});

module.exports = router;
