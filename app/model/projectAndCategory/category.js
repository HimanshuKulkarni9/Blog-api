const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Category Schema
  const CategorySchema = new Schema({
    category: { type: String, required: true },
    shortDescription: { type: String }, 
    images: { type: String }, 
  });

module.exports = mongoose.model('Category', CategorySchema);
