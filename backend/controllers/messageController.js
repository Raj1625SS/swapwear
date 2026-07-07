const fs = require('fs');
const Message = require('../models/Message');
const SwapRequest = require('../models/SwapRequest');
const { uploadToCloudinary } = require('../config/cloudinary');

const assertParticipant = (swap, userId) => {
  return String(swap.requester) === String(userId) || String(swap.owner) === String(userId);
};

// GET /api/messages/:swapId
const getMessages = async (req, res, next) => {
  try {
    const swap = await SwapRequest.findById(req.params.swapId);
    if (!swap) return res.status(404).json({ success: false, message: 'Swap not found' });
    if (!assertParticipant(swap, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this conversation' });
    }

    const messages = await Message.find({ swap: swap._id })
      .populate('sender', 'name avatar')
      .sort('createdAt');

    // mark as seen
    await Message.updateMany(
      { swap: swap._id, seenBy: { $ne: req.user._id } },
      { $addToSet: { seenBy: req.user._id } }
    );

    res.status(200).json({ success: true, messages });
  } catch (err) {
    next(err);
  }
};

// POST /api/messages/:swapId
const sendMessage = async (req, res, next) => {
  try {
    const swap = await SwapRequest.findById(req.params.swapId);
    if (!swap) return res.status(404).json({ success: false, message: 'Swap not found' });
    if (!assertParticipant(swap, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to message in this conversation' });
    }

    let image = { url: '', publicId: '' };
    if (req.file) {
      const result = await uploadToCloudinary(req.file.path, 'swapwear/chat');
      image = { url: result.secure_url, publicId: result.public_id };
      fs.unlink(req.file.path, () => {});
    }

    if (!req.body.text && !image.url) {
      return res.status(400).json({ success: false, message: 'Message must contain text or an image' });
    }

    const message = await Message.create({
      swap: swap._id,
      sender: req.user._id,
      text: req.body.text || '',
      image,
      seenBy: [req.user._id],
    });

    const populated = await message.populate('sender', 'name avatar');

    const io = req.app.get('io');
    if (io) io.to(`swap:${swap._id}`).emit('new_message', populated);

    res.status(201).json({ success: true, message: populated });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMessages, sendMessage };
