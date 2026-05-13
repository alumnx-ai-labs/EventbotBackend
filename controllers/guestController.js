const Guest = require('../models/Guest');

// GET /:shortcode — returns name, email, phone_number, linkedin
const getByShortcode = async (req, res) => {
  try {
    const guest = await Guest.findOne({ shortcode: req.params.shortcode }).select(
      'name email phone_number linkedin years_of_experience -_id'
    );
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json(guest);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /all — list all guests
const getAllGuests = async (req, res) => {
  try {
    const guests = await Guest.find().select('-__v');
    res.json(guests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /update/:shortcode — full update
const updateGuest = async (req, res) => {
  try {
    const guest = await Guest.findOneAndUpdate(
      { shortcode: req.params.shortcode },
      { $set: req.body },
      { new: true, runValidators: true }
    ).select('-__v');
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json({ message: 'Guest updated', guest });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /edit/:shortcode — partial edit (same logic, semantic alias)
const editGuest = async (req, res) => {
  try {
    const guest = await Guest.findOneAndUpdate(
      { shortcode: req.params.shortcode },
      { $set: req.body },
      { new: true, runValidators: true }
    ).select('-__v');
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json({ message: 'Guest edited', guest });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /delete/:shortcode
const deleteGuest = async (req, res) => {
  try {
    const guest = await Guest.findOneAndDelete({ shortcode: req.params.shortcode });
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json({ message: 'Guest deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getByShortcode, getAllGuests, updateGuest, editGuest, deleteGuest };
