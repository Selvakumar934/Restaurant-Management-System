const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Customer = require('../models/Customer');
const Staff = require('../models/Staff');
const Category = require('../models/Category');
const Menu = require('../models/Menu');
const Table = require('../models/Table');
const Inventory = require('../models/Inventory');
const Supplier = require('../models/Supplier');
const connectDB = require('../config/db');

const seedData = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Customer.deleteMany({}),
      Staff.deleteMany({}),
      Category.deleteMany({}),
      Menu.deleteMany({}),
      Table.deleteMany({}),
      Inventory.deleteMany({}),
      Supplier.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@restaurant.com',
      password: 'password123',
      role: 'admin',
      phone: '+1234567890',
      isVerified: true,
    });

    const managerUser = await User.create({
      name: 'Manager User',
      email: 'manager@restaurant.com',
      password: 'password123',
      role: 'manager',
      phone: '+1234567891',
      isVerified: true,
    });

    const chefUser = await User.create({
      name: 'Chef John',
      email: 'chef@restaurant.com',
      password: 'password123',
      role: 'chef',
      phone: '+1234567892',
      isVerified: true,
    });

    const waiterUser = await User.create({
      name: 'Waiter Mike',
      email: 'waiter@restaurant.com',
      password: 'password123',
      role: 'waiter',
      phone: '+1234567893',
      isVerified: true,
    });

    const cashierUser = await User.create({
      name: 'Cashier Sarah',
      email: 'cashier@restaurant.com',
      password: 'password123',
      role: 'cashier',
      phone: '+1234567894',
      isVerified: true,
    });

    const customerUser = await User.create({
      name: 'John Doe',
      email: 'customer@test.com',
      password: 'password123',
      role: 'customer',
      phone: '+1234567895',
      isVerified: true,
    });

    console.log('Created users');

    // Create customer profile
    await Customer.create({
      user: customerUser._id,
      phone: '+1234567895',
      address: { street: '123 Main St', city: 'New York', state: 'NY', zipCode: '10001' },
      preferences: { favoriteCuisines: ['Italian', 'Mexican'], seatingPreference: 'indoor' },
      loyaltyPoints: 100,
    });

    console.log('Created customer profile');

    // Create staff profiles
    await Staff.create({
      user: managerUser._id,
      employeeId: 'MGR0001',
      position: 'manager',
      department: 'management',
      salary: 60000,
      shift: 'morning',
      contactInfo: { phone: '+1234567891', email: 'manager@restaurant.com' },
    });

    await Staff.create({
      user: chefUser._id,
      employeeId: 'CHF0001',
      position: 'chef',
      department: 'kitchen',
      salary: 50000,
      shift: 'morning',
      contactInfo: { phone: '+1234567892', email: 'chef@restaurant.com' },
    });

    await Staff.create({
      user: waiterUser._id,
      employeeId: 'WTR0001',
      position: 'waiter',
      department: 'service',
      salary: 30000,
      shift: 'morning',
      contactInfo: { phone: '+1234567893', email: 'waiter@restaurant.com' },
    });

    await Staff.create({
      user: cashierUser._id,
      employeeId: 'CSH0001',
      position: 'cashier',
      department: 'cashier',
      salary: 35000,
      shift: 'afternoon',
      contactInfo: { phone: '+1234567894', email: 'cashier@restaurant.com' },
    });

    // Add 5th staff - inventory manager
    const invManagerUser = await User.create({
      name: 'Inventory Manager',
      email: 'inventory@restaurant.com',
      password: 'password123',
      role: 'inventory_manager',
      phone: '+1234567896',
      isVerified: true,
    });

    await Staff.create({
      user: invManagerUser._id,
      employeeId: 'INV0001',
      position: 'inventory_manager',
      department: 'inventory',
      salary: 40000,
      shift: 'morning',
      contactInfo: { phone: '+1234567896', email: 'inventory@restaurant.com' },
    });

    console.log('Created staff profiles');

    // Create categories
    const categories = await Category.create([
      { name: 'Appetizers', description: 'Start your meal with these delicious options', displayOrder: 1, icon: 'appetizer' },
      { name: 'Main Course', description: 'Hearty and fulfilling main dishes', displayOrder: 2, icon: 'main-course' },
      { name: 'Desserts', description: 'Sweet treats to end your meal', displayOrder: 3, icon: 'dessert' },
      { name: 'Beverages', description: 'Refreshing drinks and beverages', displayOrder: 4, icon: 'beverage' },
      { name: 'Salads', description: 'Fresh and healthy salad options', displayOrder: 5, icon: 'salad' },
    ]);

    console.log('Created categories');

    // Create menu items (20+)
    const menuItems = await Menu.create([
      // Appetizers
      { name: 'Bruschetta', description: 'Toasted bread with tomatoes, basil, and mozzarella', price: 8.99, category: categories[0]._id, preparationTime: 10, isVegetarian: true, nutritionalInfo: { calories: 250, protein: 8, carbs: 30, fat: 12 } },
      { name: 'Calamari Fritti', description: 'Crispy fried calamari with marinara sauce', price: 12.99, category: categories[0]._id, preparationTime: 12, nutritionalInfo: { calories: 350, protein: 15, carbs: 25, fat: 20 } },
      { name: 'Spinach Artichoke Dip', description: 'Creamy dip served with tortilla chips', price: 10.99, category: categories[0]._id, preparationTime: 8, isVegetarian: true, nutritionalInfo: { calories: 400, protein: 10, carbs: 20, fat: 30 } },
      { name: 'Chicken Wings', description: 'Spicy buffalo wings with blue cheese dip', price: 14.99, category: categories[0]._id, preparationTime: 15, nutritionalInfo: { calories: 450, protein: 30, carbs: 10, fat: 32 } },
      // Main Course
      { name: 'Grilled Salmon', description: 'Atlantic salmon with lemon butter sauce and seasonal vegetables', price: 28.99, category: categories[1]._id, isFeatured: true, preparationTime: 20, isGlutenFree: true, nutritionalInfo: { calories: 520, protein: 42, carbs: 15, fat: 28 } },
      { name: 'Filet Mignon', description: '8oz prime cut with mashed potatoes and asparagus', price: 42.99, category: categories[1]._id, isFeatured: true, preparationTime: 25, nutritionalInfo: { calories: 680, protein: 48, carbs: 25, fat: 38 } },
      { name: 'Chicken Parmesan', description: 'Breaded chicken breast with marinara and melted mozzarella', price: 22.99, category: categories[1]._id, preparationTime: 20, nutritionalInfo: { calories: 650, protein: 40, carbs: 35, fat: 32 } },
      { name: 'Vegetable Stir Fry', description: 'Fresh vegetables wok-fried with tofu in soy ginger sauce', price: 16.99, category: categories[1]._id, isVegetarian: true, isVegan: true, preparationTime: 15, nutritionalInfo: { calories: 380, protein: 18, carbs: 40, fat: 14 } },
      { name: 'Spaghetti Carbonara', description: 'Classic pasta with pancetta, egg, and parmesan', price: 18.99, category: categories[1]._id, preparationTime: 18, nutritionalInfo: { calories: 720, protein: 28, carbs: 65, fat: 36 } },
      { name: 'BBQ Ribs', description: 'Slow-cooked pork ribs with house barbecue sauce', price: 26.99, category: categories[1]._id, preparationTime: 30, nutritionalInfo: { calories: 800, protein: 45, carbs: 30, fat: 48 } },
      // Desserts
      { name: 'Tiramisu', description: 'Classic Italian coffee-flavored dessert', price: 9.99, category: categories[2]._id, isFeatured: true, preparationTime: 5, isVegetarian: true, nutritionalInfo: { calories: 380, protein: 6, carbs: 35, fat: 24 } },
      { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with molten center and vanilla ice cream', price: 11.99, category: categories[2]._id, preparationTime: 12, isVegetarian: true, nutritionalInfo: { calories: 520, protein: 8, carbs: 55, fat: 30 } },
      { name: 'New York Cheesecake', description: 'Creamy cheesecake with berry compote', price: 8.99, category: categories[2]._id, preparationTime: 3, isVegetarian: true, nutritionalInfo: { calories: 420, protein: 8, carbs: 30, fat: 32 } },
      { name: 'Crème Brûlée', description: 'Classic French vanilla custard with caramelized sugar', price: 7.99, category: categories[2]._id, preparationTime: 5, isGlutenFree: true, nutritionalInfo: { calories: 340, protein: 5, carbs: 22, fat: 26 } },
      // Beverages
      { name: 'Fresh Lemonade', description: 'House-made lemonade with fresh mint', price: 4.99, category: categories[3]._id, preparationTime: 3, isVegan: true, isGlutenFree: true, nutritionalInfo: { calories: 120, protein: 0, carbs: 30, fat: 0 } },
      { name: 'Espresso', description: 'Double shot of our signature espresso blend', price: 3.99, category: categories[3]._id, preparationTime: 3, isVegan: true, isGlutenFree: true, nutritionalInfo: { calories: 5, protein: 0, carbs: 0, fat: 0 } },
      { name: 'Mango Smoothie', description: 'Fresh mango blended with yogurt and honey', price: 6.99, category: categories[3]._id, preparationTime: 5, isVegetarian: true, isGlutenFree: true, nutritionalInfo: { calories: 280, protein: 6, carbs: 52, fat: 6 } },
      { name: 'Iced Tea', description: 'Refreshing house-brewed iced tea', price: 3.49, category: categories[3]._id, preparationTime: 2, isVegan: true, nutritionalInfo: { calories: 80, protein: 0, carbs: 20, fat: 0 } },
      // Salads
      { name: 'Caesar Salad', description: 'Romaine lettuce, croutons, parmesan with Caesar dressing', price: 12.99, category: categories[4]._id, preparationTime: 8, isVegetarian: true, nutritionalInfo: { calories: 350, protein: 12, carbs: 20, fat: 24 } },
      { name: 'Greek Salad', description: 'Tomatoes, cucumbers, olives, feta with vinaigrette', price: 11.99, category: categories[4]._id, preparationTime: 8, isVegetarian: true, isGlutenFree: true, nutritionalInfo: { calories: 280, protein: 8, carbs: 15, fat: 20 } },
      { name: 'Grilled Chicken Salad', description: 'Mixed greens with grilled chicken, avocado, and balsamic', price: 15.99, category: categories[4]._id, isFeatured: true, preparationTime: 12, isGlutenFree: true, nutritionalInfo: { calories: 420, protein: 32, carbs: 12, fat: 28 } },
      { name: 'Mediterranean Bowl', description: 'Quinoa, chickpeas, roasted vegetables, tahini dressing', price: 14.99, category: categories[4]._id, isVegan: true, isGlutenFree: true, preparationTime: 10, nutritionalInfo: { calories: 450, protein: 16, carbs: 55, fat: 18 } },
    ]);

    console.log(`Created ${menuItems.length} menu items`);

    // Create tables
    await Table.create([
      { tableNumber: 'T1', capacity: 2, section: 'indoor', shape: 'square', position: { x: 100, y: 100 } },
      { tableNumber: 'T2', capacity: 2, section: 'indoor', shape: 'square', position: { x: 250, y: 100 } },
      { tableNumber: 'T3', capacity: 4, section: 'indoor', shape: 'round', position: { x: 100, y: 250 } },
      { tableNumber: 'T4', capacity: 4, section: 'indoor', shape: 'round', position: { x: 250, y: 250 } },
      { tableNumber: 'T5', capacity: 6, section: 'indoor', shape: 'rectangle', position: { x: 400, y: 100 } },
      { tableNumber: 'T6', capacity: 6, section: 'outdoor', shape: 'rectangle', position: { x: 100, y: 400 } },
      { tableNumber: 'T7', capacity: 4, section: 'outdoor', shape: 'round', position: { x: 300, y: 400 } },
      { tableNumber: 'T8', capacity: 8, section: 'vip', shape: 'round', position: { x: 500, y: 200 }, minimumSpend: 200 },
      { tableNumber: 'T9', capacity: 4, section: 'bar', shape: 'square', position: { x: 600, y: 100 } },
      { tableNumber: 'T10', capacity: 10, section: 'private', shape: 'rectangle', position: { x: 500, y: 350 }, minimumSpend: 500 },
    ]);

    console.log('Created 10 tables');

    // Create suppliers
    const suppliers = await Supplier.create([
      {
        name: 'Fresh Foods Co.',
        contactPerson: { name: 'Alice Johnson', phone: '+1987654321', email: 'alice@freshfoods.com' },
        phone: '+1987654321',
        email: 'orders@freshfoods.com',
        category: 'produce',
        paymentTerms: 'net-30',
        leadTime: 2,
        minimumOrder: 100,
      },
      {
        name: 'Premium Meats Inc.',
        contactPerson: { name: 'Bob Smith', phone: '+1987654322', email: 'bob@premiummeats.com' },
        phone: '+1987654322',
        email: 'orders@premiummeats.com',
        category: 'meat',
        paymentTerms: 'net-15',
        leadTime: 3,
        minimumOrder: 200,
      },
      {
        name: 'Dairy & More',
        contactPerson: { name: 'Carol Davis', phone: '+1987654323', email: 'carol@dairymore.com' },
        phone: '+1987654323',
        email: 'orders@dairymore.com',
        category: 'dairy',
        paymentTerms: 'net-30',
        leadTime: 1,
        minimumOrder: 50,
      },
      {
        name: 'Global Beverages',
        contactPerson: { name: 'David Wilson', phone: '+1987654324', email: 'david@globalbev.com' },
        phone: '+1987654324',
        email: 'orders@globalbev.com',
        category: 'beverages',
        paymentTerms: 'net-45',
        leadTime: 5,
        minimumOrder: 150,
      },
      {
        name: 'Quality Dry Goods',
        contactPerson: { name: 'Eva Martinez', phone: '+1987654325', email: 'eva@qualitydry.com' },
        phone: '+1987654325',
        email: 'orders@qualitydry.com',
        category: 'dry-goods',
        paymentTerms: 'net-30',
        leadTime: 4,
        minimumOrder: 100,
      },
    ]);

    console.log('Created 5 suppliers');

    // Create inventory items
    await Inventory.create([
      { name: 'Tomatoes', sku: 'PROD-001', category: 'produce', unit: 'kg', quantity: 25, minimumStock: 10, maximumStock: 50, reorderPoint: 15, unitPrice: 3.99, supplier: suppliers[0]._id, location: 'Cooler A1' },
      { name: 'Chicken Breast', sku: 'MEAT-001', category: 'meat', unit: 'kg', quantity: 15, minimumStock: 10, maximumStock: 30, reorderPoint: 12, unitPrice: 8.99, supplier: suppliers[1]._id, location: 'Freezer B2' },
      { name: 'Salmon Fillet', sku: 'SEAF-001', category: 'seafood', unit: 'kg', quantity: 8, minimumStock: 5, maximumStock: 20, reorderPoint: 6, unitPrice: 15.99, supplier: suppliers[1]._id, location: 'Freezer B1' },
      { name: 'Mozzarella Cheese', sku: 'DAIR-001', category: 'dairy', unit: 'kg', quantity: 12, minimumStock: 5, maximumStock: 25, reorderPoint: 8, unitPrice: 6.99, supplier: suppliers[2]._id, location: 'Cooler A2' },
      { name: 'Olive Oil', sku: 'DRY-001', category: 'dry-goods', unit: 'L', quantity: 20, minimumStock: 5, maximumStock: 30, reorderPoint: 10, unitPrice: 12.99, supplier: suppliers[4]._id, location: 'Pantry C1' },
      { name: 'Pasta', sku: 'DRY-002', category: 'dry-goods', unit: 'kg', quantity: 30, minimumStock: 10, maximumStock: 50, reorderPoint: 15, unitPrice: 2.99, supplier: suppliers[4]._id, location: 'Pantry C2' },
      { name: 'Mixed Greens', sku: 'PROD-002', category: 'produce', unit: 'kg', quantity: 8, minimumStock: 5, maximumStock: 15, reorderPoint: 6, unitPrice: 5.99, supplier: suppliers[0]._id, location: 'Cooler A1' },
      { name: 'Coffee Beans', sku: 'BEV-001', category: 'beverages', unit: 'kg', quantity: 5, minimumStock: 3, maximumStock: 10, reorderPoint: 4, unitPrice: 18.99, supplier: suppliers[3]._id, location: 'Pantry C3' },
      { name: 'Lemons', sku: 'PROD-003', category: 'produce', unit: 'kg', quantity: 3, minimumStock: 5, maximumStock: 15, reorderPoint: 6, unitPrice: 2.99, supplier: suppliers[0]._id, location: 'Cooler A1' },
      { name: 'Butter', sku: 'DAIR-002', category: 'dairy', unit: 'kg', quantity: 10, minimumStock: 5, maximumStock: 20, reorderPoint: 8, unitPrice: 4.99, supplier: suppliers[2]._id, location: 'Cooler A2' },
    ]);

    console.log('Created 10 inventory items');

    console.log('\n✅ Seed data created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin: admin@restaurant.com / password123');
    console.log('   Manager: manager@restaurant.com / password123');
    console.log('   Chef: chef@restaurant.com / password123');
    console.log('   Waiter: waiter@restaurant.com / password123');
    console.log('   Cashier: cashier@restaurant.com / password123');
    console.log('   Customer: customer@test.com / password123');
    console.log('   Inventory: inventory@restaurant.com / password123\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();

