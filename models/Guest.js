const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema(
  {
    shortcode: {
      type: String,
      unique: true,
      length: 7,
    },
    guest_id: {
      type: String,
      unique: true,
      sparse: true,
    },
    name: { type: String, default: null },
    first_name: { type: String, default: null },
    last_name: { type: String, default: null },
    email: { type: String, default: null },
    phone_number: { type: String, default: null },
    created_at: { type: Date, default: null },
    approval_status: { type: String, default: null },
    checked_in_at: { type: Date, default: null },
    utm_source: { type: String, default: null },
    qr_code_url: { type: String, default: null },
    amount: { type: Number, default: null },
    amount_tax: { type: Number, default: null },
    amount_discount: { type: Number, default: null },
    currency: { type: String, default: null },
    coupon_code: { type: String, default: null },
    eth_address: { type: String, default: null },
    solana_address: { type: String, default: null },
    survey_response_rating: { type: Number, default: null },
    survey_response_feedback: { type: String, default: null },
    ticket_type_id: { type: String, default: null },
    ticket_name: { type: String, default: null },
    linkedin: { type: String, default: null },
    expectations: { type: String, default: null },
    how_can_help: { type: String, default: null },
    about_you: { type: String, default: null },
    is_startup: { type: String, default: null },
    job_openings: { type: String, default: null },
    job_links: { type: String, default: null },
    pass_type: { type: String, default: null },
    years_of_experience: { type: Number, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Guest', guestSchema);
