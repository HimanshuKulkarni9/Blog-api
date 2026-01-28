const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Subcategory Schema
const SubcategorySchema = new Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true, unique: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

// Update `updated_at` field before saving the document
SubcategorySchema.pre('save', function (next) {
  this.updated_at = Date.now();
  next();
});

module.exports = mongoose.model('Subcategory', SubcategorySchema);
