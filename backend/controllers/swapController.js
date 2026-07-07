const SwapRequest = require('../models/SwapRequest');
const Listing = require('../models/Listing');
const Notification = require('../models/Notification');

const notify = async (req, { user, type, title, body, link }) => {
  const notification = await Notification.create({ user, type, title, body, link });
  const io = req.app.get('io');
  if (io) io.to(`user:${user}`).emit('notification', notification);
  return notification;
};

// POST /api/swaps
const createSwapRequest = async (req, res, next) => {
  try {
    const { requestedListingId, offeredListingId, message } = req.body;

    const requestedListing = await Listing.findById(requestedListingId);
    if (!requestedListing || requestedListing.status !== 'available') {
      return res.status(400).json({ success: false, message: 'This listing is not available for swap' });
    }
    if (String(requestedListing.owner) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot request a swap on your own listing' });
    }

    if (offeredListingId) {
      const offered = await Listing.findById(offeredListingId);
      if (!offered || String(offered.owner) !== String(req.user._id)) {
        return res.status(400).json({ success: false, message: 'Invalid offered listing' });
      }
    }

    const swap = await SwapRequest.create({
      requester: req.user._id,
      owner: requestedListing.owner,
      requestedListing: requestedListing._id,
      offeredListing: offeredListingId || null,
      message: message || '',
    });

    requestedListing.status = 'pending';
    await requestedListing.save();

    await notify(req, {
      user: requestedListing.owner,
      type: 'swap_request',
      title: 'New swap request',
      body: `${req.user.name} wants to swap for "${requestedListing.title}"`,
      link: `/swaps/${swap._id}`,
    });

    res.status(201).json({ success: true, swap });
  } catch (err) {
    next(err);
  }
};

// GET /api/swaps  (all swaps for the current user, as requester or owner)
const getMySwaps = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { $or: [{ requester: req.user._id }, { owner: req.user._id }] };
    if (status) query.status = status;

    const swaps = await SwapRequest.find(query)
      .populate('requester', 'name avatar ratingAverage')
      .populate('owner', 'name avatar ratingAverage')
      .populate('requestedListing')
      .populate('offeredListing')
      .sort('-createdAt');

    res.status(200).json({ success: true, count: swaps.length, swaps });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/swaps/:id  — accept | reject | complete | cancel
const updateSwapStatus = async (req, res, next) => {
  try {
    const { action } = req.body; // 'accept' | 'reject' | 'complete' | 'cancel'
    const swap = await SwapRequest.findById(req.params.id).populate('requestedListing');
    if (!swap) return res.status(404).json({ success: false, message: 'Swap request not found' });

    const isOwner = String(swap.owner) === String(req.user._id);
    const isRequester = String(swap.requester) === String(req.user._id);
    if (!isOwner && !isRequester) {
      return res.status(403).json({ success: false, message: 'Not authorized on this swap request' });
    }

    const transitions = {
      accept: { allowedBy: 'owner', from: ['pending'], to: 'accepted' },
      reject: { allowedBy: 'owner', from: ['pending'], to: 'rejected' },
      complete: { allowedBy: 'either', from: ['accepted'], to: 'completed' },
      cancel: { allowedBy: 'either', from: ['pending', 'accepted'], to: 'cancelled' },
    };

    const t = transitions[action];
    if (!t) return res.status(400).json({ success: false, message: 'Invalid action' });
    if (t.allowedBy === 'owner' && !isOwner) {
      return res.status(403).json({ success: false, message: 'Only the listing owner can perform this action' });
    }
    if (!t.from.includes(swap.status)) {
      return res.status(400).json({ success: false, message: `Cannot ${action} a swap in status "${swap.status}"` });
    }

    swap.status = t.to;
    await swap.save();

    const listing = await Listing.findById(swap.requestedListing._id);
    if (listing) {
      if (t.to === 'accepted') listing.status = 'pending';
      if (t.to === 'completed') {
        listing.status = 'swapped';
        await require('../models/User').findByIdAndUpdate(swap.owner, { $inc: { completedSwaps: 1 } });
        await require('../models/User').findByIdAndUpdate(swap.requester, { $inc: { completedSwaps: 1 } });
      }
      if (t.to === 'rejected' || t.to === 'cancelled') listing.status = 'available';
      await listing.save();
    }

    const notifyTarget = isOwner ? swap.requester : swap.owner;
    await notify(req, {
      user: notifyTarget,
      type: `swap_${t.to}`.replace('cancelled', 'rejected').startsWith('swap_') ? `swap_${t.to === 'cancelled' ? 'rejected' : t.to}` : 'system',
      title: `Swap request ${t.to}`,
      body: `Your swap request for "${listing?.title || 'a listing'}" is now ${t.to}`,
      link: `/swaps/${swap._id}`,
    });

    res.status(200).json({ success: true, swap });
  } catch (err) {
    next(err);
  }
};

module.exports = { createSwapRequest, getMySwaps, updateSwapStatus };
