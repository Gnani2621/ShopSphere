import bcrypt from 'bcryptjs';
import Product from './models/Product.js';
import User from './models/User.js';

const products = [
  // Electronics (10)
  {name:'Aero Wireless Headphones',description:'Comfortable over-ear headphones with rich sound and long battery life.',category:'Electronics',price:3999,image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30b?auto=format&fit=crop&w=900&q=80',stock:30,featured:true},
  {name:'Urban Smart Watch',description:'Track workouts, notifications and everyday activity with a clean design.',category:'Electronics',price:5499,image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',stock:24,featured:true},
  {name:'Mechanical Keyboard',description:'A tactile compact keyboard designed for productive desk setups.',category:'Electronics',price:4599,image:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',stock:15},
  {name:'Portable Bluetooth Speaker',description:'Compact wireless speaker for music at home or on the go.',category:'Electronics',price:2199,image:'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',stock:16},
  {name:'Wireless Mouse',description:'Ergonomic wireless mouse with precise tracking and quiet clicks.',category:'Electronics',price:1299,image:'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',stock:42},
  {name:'Mirrorless Camera',description:'A versatile camera for everyday photography and creative projects.',category:'Electronics',price:45999,image:'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',stock:7,featured:true},
  {name:'USB-C Hub',description:'Multiport hub with useful connections for your laptop workspace.',category:'Electronics',price:1899,image:'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80',stock:28},
  {name:'Noise Cancelling Earbuds',description:'Compact earbuds designed for commuting, focus and everyday listening.',category:'Electronics',price:3499,image:'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',stock:22},
  {name:'Laptop Stand',description:'Adjustable aluminium stand for a more comfortable desk setup.',category:'Electronics',price:1599,image:'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',stock:19},
  {name:'Power Bank 20000mAh',description:'High-capacity portable charging for devices while travelling.',category:'Electronics',price:2499,image:'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',stock:31},
  // Fashion (10)
  {name:'Classic Cotton T-Shirt',description:'Soft cotton tee with a relaxed fit for everyday wear.',category:'Fashion',price:899,image:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',stock:40,featured:true},
  {name:'Minimal Sneakers',description:'Versatile sneakers for daily comfort and a minimalist look.',category:'Fashion',price:3299,image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',stock:35,featured:true},
  {name:'Denim Jacket',description:'Classic denim layer with a timeless everyday silhouette.',category:'Fashion',price:2999,image:'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=80',stock:14},
  {name:'Linen Shirt',description:'Breathable linen blend shirt for relaxed days and warm weather.',category:'Fashion',price:1799,image:'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',stock:25},
  {name:'Everyday Hoodie',description:'A comfortable fleece hoodie with a clean, versatile design.',category:'Fashion',price:2199,image:'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',stock:18},
  {name:'Slim Fit Chinos',description:'Smart casual chinos with stretch and a comfortable fit.',category:'Fashion',price:1999,image:'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80',stock:21},
  {name:'Running Shoes',description:'Lightweight running shoes for training and daily walks.',category:'Fashion',price:3799,image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',stock:20},
  {name:'Everyday Polo',description:'A classic polo shirt with a neat collar and soft fabric.',category:'Fashion',price:1199,image:'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?auto=format&fit=crop&w=900&q=80',stock:27},
  {name:'Casual Joggers',description:'Comfortable joggers for downtime, travel and casual outings.',category:'Fashion',price:1499,image:'https://images.unsplash.com/photo-1552902865-b72c031ac5b4?auto=format&fit=crop&w=900&q=80',stock:23},
  {name:'Formal Oxford Shirt',description:'A crisp button-down shirt suitable for office and occasions.',category:'Fashion',price:2299,image:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80',stock:16},
  // Accessories (8)
  {name:'Everyday Backpack',description:'A lightweight everyday backpack with practical storage and durable finish.',category:'Accessories',price:2499,image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',stock:18,featured:true},
  {name:'Classic Sunglasses',description:'Lightweight frame and timeless styling for sunny days.',category:'Accessories',price:1299,image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',stock:20},
  {name:'Leather Wallet',description:'Compact wallet with organised card slots and a classic finish.',category:'Accessories',price:999,image:'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',stock:34},
  {name:'Canvas Tote Bag',description:'Reusable canvas tote for errands, books and everyday essentials.',category:'Accessories',price:599,image:'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80',stock:45},
  {name:'Steel Water Bottle',description:'Reusable insulated bottle to keep drinks handy throughout the day.',category:'Accessories',price:799,image:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',stock:37},
  {name:'Analog Wrist Watch',description:'A refined analog watch with a clean dial and versatile styling.',category:'Accessories',price:2799,image:'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',stock:12},
  {name:'Travel Organizer',description:'Keep chargers, cables and travel essentials neatly organised.',category:'Accessories',price:899,image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',stock:29},
  {name:'Leather Belt',description:'Everyday belt with a simple buckle and durable construction.',category:'Accessories',price:1099,image:'https://images.unsplash.com/photo-1624222247344-550fb8a7d5a?auto=format&fit=crop&w=900&q=80',stock:20},
  // Home (10)
  {name:'Desk Lamp',description:'Warm adjustable lighting for focused work and study sessions.',category:'Home',price:1599,image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',stock:12,featured:true},
  {name:'Ceramic Coffee Mug',description:'A simple ceramic mug for your morning coffee or tea.',category:'Home',price:499,image:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3?auto=format&fit=crop&w=900&q=80',stock:50},
  {name:'Decorative Cushion',description:'Soft decorative cushion to add comfort to your living space.',category:'Home',price:699,image:'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=900&q=80',stock:26},
  {name:'Cotton Bedsheet Set',description:'Soft cotton bedsheet set for a relaxed and comfortable bedroom.',category:'Home',price:1899,image:'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',stock:15},
  {name:'Indoor Planter',description:'Minimal planter for adding greenery to your home or workspace.',category:'Home',price:799,image:'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=80',stock:22},
  {name:'Wooden Wall Clock',description:'Simple wall clock with a warm wood-inspired finish.',category:'Home',price:1299,image:'https://images.unsplash.com/photo-1563861826100-9cb868a1b2?auto=format&fit=crop&w=900&q=80',stock:11},
  {name:'Glass Storage Jars',description:'Set of kitchen jars for storing pantry essentials neatly.',category:'Home',price:649,image:'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&q=80',stock:30},
  {name:'Scented Candle',description:'A gentle scented candle for a cosy evening atmosphere.',category:'Home',price:599,image:'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',stock:33},
  {name:'Throw Blanket',description:'Soft throw blanket for your sofa, reading nook or bedroom.',category:'Home',price:1499,image:'https://images.unsplash.com/photo-1600369671236-e74521d4b6e?auto=format&fit=crop&w=900&q=80',stock:17},
  {name:'Serving Tray',description:'Multipurpose tray for serving drinks or styling a coffee table.',category:'Home',price:899,image:'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',stock:14},
];

// Initialize demo data only when the product collection is empty.
// This function is safe to run on every backend startup: it never deletes products.
export async function initializeData() {
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(products);
    console.log(`Initialized ${products.length} ShopSphere products.`);
  } else {
    console.log(`Product initialization skipped: ${productCount} products already exist.`);
  }

  const admin = await User.findOne({ email: 'admin@shopsphere.local' });
  if (!admin) {
    await User.create({
      name: 'ShopSphere Admin',
      email: 'admin@shopsphere.local',
      password: await bcrypt.hash('Admin123!', 10),
      role: 'admin',
    });
    console.log('Created demo admin user: admin@shopsphere.local');
  }
}
