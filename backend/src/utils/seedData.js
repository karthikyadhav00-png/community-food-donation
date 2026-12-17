const mongoose = require('mongoose');
const User = require('../models/User');
const Donor = require('../models/Donor');
const RecipientOrganization = require('../models/RecipientOrganization');
const Admin = require('../models/Admin');
const FoodCategory = require('../models/FoodCategory');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Connect to database
async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodDonationDB';

  try {
    await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${mongoUri}`);
  } catch (error) {
    console.log('MongoDB not available, using in-memory database...');
    const mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    console.log('MongoDB Memory Server Connected');
  }
}

connectDB();

// Sample data
const sampleData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Donor.deleteMany({});
    await RecipientOrganization.deleteMany({});
    await Admin.deleteMany({});

    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create admin user
    const adminUser = new User({
      email: 'admin@foodplatform.com',
      password: hashedPassword,
      role: 'admin',
      isVerified: true
    });
    await adminUser.save();

    const admin = new Admin({
      user: adminUser._id,
      firstName: 'Admin',
      lastName: 'User',
      role: 'superadmin'
    });
    await admin.save();

    // Create donor users
    const donor1 = new User({
      email: 'john@gmail.com',
      password: hashedPassword,
      role: 'donor',
      isVerified: true
    });
    await donor1.save();

    const donorProfile1 = new Donor({
      user: donor1._id,
      name: 'John Smith',
      phone: '+1 555-123-4567',
      organization: 'Green Valley Restaurant',
      address: '123 Restaurant St, Food City'
    });
    await donorProfile1.save();

    const donor2 = new User({
      email: 'sarah@gmail.com',
      password: hashedPassword,
      role: 'donor',
      isVerified: true
    });
    await donor2.save();

    const donorProfile2 = new Donor({
      user: donor2._id,
      name: 'Sarah Johnson',
      phone: '+1 555-987-6543',
      organization: 'Fresh Mart Supermarket',
      address: '456 Market Ave, Grocery Town'
    });
    await donorProfile2.save();

    // Create recipient organization users
    const recipient1 = new User({
      email: 'shelter@community.org',
      password: hashedPassword,
      role: 'recipient',
      isVerified: true
    });
    await recipient1.save();

    const recipientOrg1 = new RecipientOrganization({
      user: recipient1._id,
      organizationName: 'City Shelter',
      phone: '+1 555-111-2222',
      address: '789 Shelter Blvd, City Center',
      type: 'soup_kitchen',
      isVerified: true
    });
    await recipientOrg1.save();

    const recipient2 = new User({
      email: 'foodbank@nonprofit.org',
      password: hashedPassword,
      role: 'recipient',
      isVerified: true
    });
    await recipient2.save();

    const recipientOrg2 = new RecipientOrganization({
      user: recipient2._id,
      organizationName: 'Community Food Bank',
      phone: '+1 555-333-4444',
      address: '321 Food Drive, Nonprofit District',
      type: 'nonprofit',
      isVerified: true
    });
    await recipientOrg2.save();

    // Seed food categories
    const categories = await FoodCategory.find();
    if (categories.length === 0) {
      await FoodCategory.insertMany([
        { name: 'Cooked Food', icon: '🍲', description: 'Prepared meals and cooked dishes' },
        { name: 'Fruits', icon: '🍎', description: 'Fresh fruits and fruit items' },
        { name: 'Vegetables', icon: '🥬', description: 'Fresh vegetables and greens' },
        { name: 'Packaged Food', icon: '🥫', description: 'Canned goods and packaged items' },
        { name: 'Bakery Items', icon: '🍞', description: 'Bread, pastries, and baked goods' },
        { name: 'Dairy Products', icon: '🧀', description: 'Milk, cheese, yogurt, etc.' },
        { name: 'Groceries', icon: '🛒', description: 'Dry goods and pantry items' },
        { name: 'Other Edible Food', icon: '🍽️', description: 'Other food items' }
      ]);
    }

    console.log('Sample data seeded successfully!');
    console.log('\nTest Users:');
    console.log('Admin: admin@foodplatform.com / password123');
    console.log('Donor: john@gmail.com / password123');
    console.log('Donor: sarah@gmail.com / password123');
    console.log('Recipient: shelter@community.org / password123');
    console.log('Recipient: foodbank@nonprofit.org / password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

sampleData();