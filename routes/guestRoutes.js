const express = require('express');
const router = express.Router();
const {
  getByShortcode,
  getAllGuests,
  updateGuest,
  editGuest,
  deleteGuest,
} = require('../controllers/guestController');

// GET all guests
router.get('/all', getAllGuests);

// GET by shortcode — returns name, email, phone, linkedin
router.get('/:shortcode', getByShortcode);

// PUT full update
router.put('/update/:shortcode', updateGuest);

// PATCH partial edit
router.patch('/edit/:shortcode', editGuest);

// DELETE
router.delete('/delete/:shortcode', deleteGuest);

module.exports = router;
