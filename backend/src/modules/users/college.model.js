const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    code: { type: String, required: true, trim: true, uppercase: true, unique: true },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    logo: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('College', collegeSchema);
