const mongoose = require('mongoose');

const energySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true // mỗi ngày chỉ có 1 bản ghi
  },
  machines: {
    type: Map,
    of: Number, // giá trị điện năng là Number
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Energy', energySchema);
