const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  discountPrice: Number,
  category: String,
  brand: String,
  images: [{ url: String, alt: String }],
  stock: Number,
  tags: [String],
  ratings: { average: Number, count: Number },
  reviews: [],
  isActive: { type: Boolean, default: true },
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product = mongoose.model('Product', productSchema);
const MONGO_URI = 'mongodb://localhost:27017/ecommerce';

// Helper to generate random number
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Categories and base items
const dataMap = {
  Electronics: [
    { base: 'Wireless Earbuds', brand: 'Boat', img: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600', tags: ['audio', 'wireless', 'music'] },
    { base: 'Smart Watch', brand: 'FireBoltt', img: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600', tags: ['smart', 'fitness', 'watch'] },
    { base: 'Bluetooth Speaker', brand: 'JBL', img: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600', tags: ['speaker', 'audio', 'party'] },
    { base: 'Power Bank 10000mAh', brand: 'Mi', img: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600', tags: ['battery', 'charger', 'mobile'] },
    { base: 'Gaming Mouse', brand: 'Logitech', img: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600', tags: ['gaming', 'mouse', 'pc'] },
    { base: 'Mechanical Keyboard', brand: 'Razer', img: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600', tags: ['gaming', 'keyboard', 'pc'] },
    { base: 'USB-C Fast Charger', brand: 'Anker', img: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600', tags: ['charger', 'cable', 'mobile'] },
    { base: 'Phone Tripod', brand: 'Digitek', img: 'https://images.unsplash.com/photo-1527015501306-6944e542af1e?w=600', tags: ['camera', 'stand', 'photography'] },
    { base: 'Laptop Stand', brand: 'Portronics', img: 'https://images.unsplash.com/photo-1616423640778-28d1b53229bd?w=600', tags: ['laptop', 'accessory', 'desk'] },
    { base: 'Smart LED Bulb', brand: 'Philips', img: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=600', tags: ['smart', 'home', 'light'] }
  ],
  Clothing: [
    { base: 'Cotton Basic T-Shirt', brand: 'H&M', img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', tags: ['shirt', 'casual', 'cotton'] },
    { base: 'Denim Jacket', brand: 'Levis', img: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=600', tags: ['jacket', 'denim', 'winter'] },
    { base: 'Jogger Pants', brand: 'Nike', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600', tags: ['pants', 'sports', 'casual'] },
    { base: 'Running Shorts', brand: 'Adidas', img: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600', tags: ['shorts', 'running', 'sports'] },
    { base: 'Casual Sneakers', brand: 'Puma', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600', tags: ['shoes', 'sneakers', 'casual'] },
    { base: 'Winter Beanie', brand: 'Zara', img: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=600', tags: ['hat', 'winter', 'warm'] },
    { base: 'Leather Belt', brand: 'Tommy', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', tags: ['belt', 'leather', 'accessory'] },
    { base: 'Graphic Hoodie', brand: 'Vans', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600', tags: ['hoodie', 'casual', 'graphic'] },
    { base: 'Formal Shirt', brand: 'Arrow', img: 'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?w=600', tags: ['shirt', 'formal', 'office'] },
    { base: 'Ankle Socks (Pack of 3)', brand: 'Nike', img: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=600', tags: ['socks', 'sports', 'cotton'] }
  ],
  Books: [
    { base: 'Atomic Habits', brand: 'Penguin', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600', tags: ['self-help', 'productivity'] },
    { base: 'Psychology of Money', brand: 'Harriman', img: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', tags: ['finance', 'money'] },
    { base: 'Deep Work', brand: 'Grand Central', img: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600', tags: ['productivity', 'focus'] },
    { base: 'The Alchemist', brand: 'Harper', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600', tags: ['fiction', 'classic'] },
    { base: 'Rich Dad Poor Dad', brand: 'Plata', img: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', tags: ['finance', 'wealth'] },
    { base: 'Sapiens', brand: 'Harper', img: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600', tags: ['history', 'humanity'] },
    { base: '1984', brand: 'Signet', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600', tags: ['fiction', 'classic'] },
    { base: 'Think and Grow Rich', brand: 'Mindset', img: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', tags: ['wealth', 'mindset'] },
    { base: 'Thinking, Fast and Slow', brand: 'Farrar', img: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600', tags: ['psychology', 'science'] },
    { base: 'The Power of Habit', brand: 'Random House', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600', tags: ['habit', 'psychology'] }
  ],
  'Home & Kitchen': [
    { base: 'Ceramic Coffee Mug', brand: 'Chumbak', img: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600', tags: ['mug', 'coffee', 'kitchen'] },
    { base: 'Non-Stick Frying Pan', brand: 'Prestige', img: 'https://images.unsplash.com/photo-1584990347449-a6fe7c26fb48?w=600', tags: ['pan', 'cooking', 'kitchen'] },
    { base: 'Glass Water Bottle', brand: 'Milton', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600', tags: ['bottle', 'water', 'eco'] },
    { base: 'Desk Organizer', brand: 'IKEA', img: 'https://images.unsplash.com/photo-1505330622279-bf7d7fc918f4?w=600', tags: ['desk', 'organizer', 'office'] },
    { base: 'Aroma Diffuser', brand: 'Bella', img: 'https://images.unsplash.com/photo-1608528577891-eb055944f2e7?w=600', tags: ['aroma', 'home', 'decor'] },
    { base: 'Cotton Bed Sheet', brand: 'Bombay Dyeing', img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600', tags: ['bed', 'cotton', 'home'] },
    { base: 'LED Table Lamp', brand: 'Wipro', img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600', tags: ['lamp', 'light', 'desk'] },
    { base: 'Kitchen Knife Set', brand: 'Pigeon', img: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=600', tags: ['knife', 'cooking', 'kitchen'] },
    { base: 'Food Storage Containers', brand: 'Tupperware', img: 'https://images.unsplash.com/photo-1584285437190-67df76f1e8e8?w=600', tags: ['container', 'storage', 'kitchen'] },
    { base: 'Hand Towel Set', brand: 'Trident', img: 'https://images.unsplash.com/photo-1584735174965-68045d6545b7?w=600', tags: ['towel', 'bath', 'home'] }
  ],
  Sports: [
    { base: 'Yoga Mat', brand: 'Boldfit', img: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600', tags: ['yoga', 'fitness', 'mat'] },
    { base: 'Resistance Bands', brand: 'Strauss', img: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600', tags: ['fitness', 'workout', 'bands'] },
    { base: 'Dumbbell 2.5kg', brand: 'Kore', img: 'https://images.unsplash.com/photo-1638202364188-f54fb3dbbcf9?w=600', tags: ['weights', 'gym', 'dumbbell'] },
    { base: 'Skipping Rope', brand: 'Vector X', img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600', tags: ['cardio', 'fitness', 'rope'] },
    { base: 'Gym Shaker Bottle', brand: 'MuscleBlaze', img: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?w=600', tags: ['bottle', 'gym', 'shaker'] },
    { base: 'Push Up Bars', brand: 'Nivia', img: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600', tags: ['fitness', 'workout', 'pushup'] },
    { base: 'Gym Bag', brand: 'Puma', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', tags: ['bag', 'gym', 'sports'] },
    { base: 'Cycling Gloves', brand: 'Decathlon', img: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600', tags: ['gloves', 'cycling', 'sports'] },
    { base: 'Waterproof Swimming Goggles', brand: 'Speedo', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600', tags: ['swimming', 'goggles', 'pool'] },
    { base: 'Ab Roller', brand: 'CultSport', img: 'https://images.unsplash.com/photo-1638202364188-f54fb3dbbcf9?w=600', tags: ['abs', 'fitness', 'workout'] }
  ]
};

const sampleProducts = [];

// Generate exactly 50 distinct low price items
const variations = ['Pro', 'Lite', 'Edition', 'Series', 'V2'];

Object.keys(dataMap).forEach(category => {
  dataMap[category].forEach((item, index) => {
    // Generate low prices: 99 to 999 max
    const basePrice = rnd(150, 1200);
    const discPrice = rnd(99, basePrice - 10);
    
    sampleProducts.push({
      name: `${item.brand} ${item.base}`,
      description: `Premium quality ${item.base.toLowerCase()} by ${item.brand}. High durability and amazing value for money.`,
      price: basePrice,
      discountPrice: discPrice,
      category: category,
      brand: item.brand,
      images: [{ url: item.img, alt: item.base }],
      stock: rnd(10, 500),
      tags: [...item.tags, item.brand.toLowerCase()],
      ratings: { average: (rnd(35, 50) / 10), count: rnd(10, 800) }
    });
  });
});

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to Product DB');
    
    await Product.deleteMany({});
    console.log('Cleared existing products');

    await Product.insertMany(sampleProducts);
    console.log(`Inserted ${sampleProducts.length} SUPER LOW PRICE sample products successfully!`);
    
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
