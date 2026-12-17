const mongoose = require('mongoose');

const foodCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  icon: {
    type: String,
    default: null
  },
  description: {
    type: String
  }
}, { timestamps: true });

// Pre-defined categories
const defaultCategories = [
  { name: 'Cooked Food', icon: '🍲', description: 'Prepared meals and cooked dishes' },
  { name: 'Fruits', icon: '🍎', description: 'Fresh fruits and fruit items' },
  { name: 'Vegetables', icon: '🥬', description: 'Fresh vegetables and greens' },
  { name: 'Packaged Food', icon: '🥫', description: 'Canned goods and packaged items' },
  { name: 'Bakery Items', icon: '🍞', description: 'Bread, pastries, and baked goods' },
  { name: 'Dairy Products', icon: '🧀', description: 'Milk, cheese, yogurt, etc.' },
  { name: 'Groceries', icon: '🛒', description: 'Dry goods and pantry items' },
  { name: 'Other Edible Food', icon: '🍽️', description: 'Other food items' }
];

const FoodCategory = mongoose.model('FoodCategory', foodCategorySchema);

// Seed default categories
const seedCategories = async () => {
  const count = await FoodCategory.countDocuments();
  if (count === 0) {
    await FoodCategory.insertMany(defaultCategories);
    console.log('Food categories seeded successfully');
  }
};

module.exports = FoodCategory;
module.exports.seedCategories = seedCategories;