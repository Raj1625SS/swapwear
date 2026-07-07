const express = require('express');
const router = express.Router();
const {
  getStats, getAllUsers, deleteUser, toggleBanUser, deleteListingAsAdmin, getAllListingsAdmin,
} = require('../controllers/adminController');
const { protect } = require('../middlewares/auth');
const requireAdmin = require('../middlewares/admin');

router.use(protect, requireAdmin);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/ban', toggleBanUser);
router.get('/listings', getAllListingsAdmin);
router.delete('/listings/:id', deleteListingAsAdmin);

module.exports = router;
