/**
 * Reset script — drops and re-creates all tables, seeds demo data
 * with correctly hashed passwords.
 *
 * Usage:  node reset-db.js
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db');

async function reset() {
  console.log('🗄️  Resetting database...\n');

  // 1. Run migrations
  const migrationSQL = fs.readFileSync(
    path.join(__dirname, 'db', 'migrations.sql'),
    'utf8'
  );
  await db.query(migrationSQL);
  console.log('✅ Migrations applied (tables created)');

  // 2. Hash the demo password
  const hash = await bcrypt.hash('password123', 10);
  console.log('✅ Password hash generated');

  // 3. Seed users
  await db.query(
    `INSERT INTO users (name, email, password, role, created_at) VALUES
      ('Admin Sarah',   'admin@example.com',   $1, 'admin',    NOW() - INTERVAL '90 days'),
      ('Admin Marcus',  'marcus@example.com',  $1, 'admin',    NOW() - INTERVAL '85 days'),
      ('Alice Johnson', 'alice@example.com',   $1, 'customer', NOW() - INTERVAL '60 days'),
      ('Bob Williams',  'bob@example.com',     $1, 'customer', NOW() - INTERVAL '45 days'),
      ('Carol Davis',   'carol@example.com',   $1, 'customer', NOW() - INTERVAL '30 days')`,
    [hash]
  );
  console.log('✅ Users seeded (2 admins + 3 customers)');

  // 4. Seed orders
  await db.query(`
    INSERT INTO orders (user_id, product_name, product_image_url, amount, order_date, created_at) VALUES
      (3, 'Sony WH-1000XM5 Headphones', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', 349.99, CURRENT_DATE - INTERVAL '5 days',  NOW() - INTERVAL '5 days'),
      (3, 'Kindle Paperwhite',          'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop', 139.99, CURRENT_DATE - INTERVAL '45 days', NOW() - INTERVAL '45 days')
  `);
  await db.query(`
    INSERT INTO orders (user_id, product_name, product_image_url, amount, order_date, created_at) VALUES
      (4, 'Apple AirPods Pro',           'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400&h=400&fit=crop', 249.99, CURRENT_DATE - INTERVAL '10 days', NOW() - INTERVAL '10 days'),
      (4, 'Mechanical Keyboard MX Keys', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop', 199.99, CURRENT_DATE - INTERVAL '60 days', NOW() - INTERVAL '60 days')
  `);
  await db.query(`
    INSERT INTO orders (user_id, product_name, product_image_url, amount, order_date, created_at) VALUES
      (5, 'Samsung Galaxy Watch 6', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', 299.99, CURRENT_DATE - INTERVAL '15 days', NOW() - INTERVAL '15 days'),
      (5, 'Logitech MX Master 3S',  'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',  99.99, CURRENT_DATE - INTERVAL '3 days',  NOW() - INTERVAL '3 days')
  `);
  console.log('✅ Orders seeded (6 orders)');

  // 5. Seed return requests
  await db.query(`
    INSERT INTO return_requests (order_id, user_id, reason, condition, status, admin_notes, created_at, updated_at) VALUES
      (1, 3, 'The noise cancellation feature is not working as expected. The left ear cup produces a buzzing sound when ANC is enabled.', 'defective', 'pending', NULL, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days')
  `);
  await db.query(`
    INSERT INTO return_requests (order_id, user_id, reason, condition, status, admin_notes, created_at, updated_at) VALUES
      (3, 4, 'Received the wrong color variant. I ordered the white version but received the black one. The product is still sealed in original packaging.', 'unopened', 'approved', 'Verified order details. Wrong color shipped. Approved for full refund.', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days')
  `);
  console.log('✅ Return requests seeded (1 pending + 1 approved)');

  await db.pool.end();
  console.log('\n🎉 Database reset complete! All demo data is fresh.');
  console.log('\n📋 Demo logins (all use password: password123):');
  console.log('   Admin:    admin@example.com');
  console.log('   Customer: alice@example.com');
  console.log('   Customer: bob@example.com');
  console.log('   Customer: carol@example.com');
}

reset().catch((err) => {
  console.error('❌ Reset failed:', err.message);
  process.exit(1);
});
