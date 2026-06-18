-- Order Returns System - Seed Data
-- Run this after migrations.sql

-- ============================================
-- USERS (passwords are bcrypt hash of 'password123')
-- ============================================
INSERT INTO users (name, email, password, role, created_at) VALUES
    ('Admin Sarah', 'admin@example.com', '$2a$10$/sUGcYLSiCr7IOtvZBAtAOwv26gCaKdz5nlk8iDB4rvUiCWeibR9O', 'admin', NOW() - INTERVAL '90 days'),
    ('Admin Marcus', 'marcus@example.com', '$2a$10$/sUGcYLSiCr7IOtvZBAtAOwv26gCaKdz5nlk8iDB4rvUiCWeibR9O', 'admin', NOW() - INTERVAL '85 days'),
    ('Alice Johnson', 'alice@example.com', '$2a$10$/sUGcYLSiCr7IOtvZBAtAOwv26gCaKdz5nlk8iDB4rvUiCWeibR9O', 'customer', NOW() - INTERVAL '60 days'),
    ('Bob Williams', 'bob@example.com', '$2a$10$/sUGcYLSiCr7IOtvZBAtAOwv26gCaKdz5nlk8iDB4rvUiCWeibR9O', 'customer', NOW() - INTERVAL '45 days'),
    ('Carol Davis', 'carol@example.com', '$2a$10$/sUGcYLSiCr7IOtvZBAtAOwv26gCaKdz5nlk8iDB4rvUiCWeibR9O', 'customer', NOW() - INTERVAL '30 days');

-- ============================================
-- ORDERS
-- ============================================
-- Alice's orders
INSERT INTO orders (user_id, product_name, product_image_url, amount, order_date, created_at) VALUES
    (3, 'Sony WH-1000XM5 Headphones', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', 349.99, CURRENT_DATE - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
    (3, 'Kindle Paperwhite', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop', 139.99, CURRENT_DATE - INTERVAL '45 days', NOW() - INTERVAL '45 days');

-- Bob's orders
INSERT INTO orders (user_id, product_name, product_image_url, amount, order_date, created_at) VALUES
    (4, 'Apple AirPods Pro', 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400&h=400&fit=crop', 249.99, CURRENT_DATE - INTERVAL '10 days', NOW() - INTERVAL '10 days'),
    (4, 'Mechanical Keyboard MX Keys', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop', 199.99, CURRENT_DATE - INTERVAL '60 days', NOW() - INTERVAL '60 days');

-- Carol's orders
INSERT INTO orders (user_id, product_name, product_image_url, amount, order_date, created_at) VALUES
    (5, 'Samsung Galaxy Watch 6', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', 299.99, CURRENT_DATE - INTERVAL '15 days', NOW() - INTERVAL '15 days'),
    (5, 'Logitech MX Master 3S', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop', 99.99, CURRENT_DATE - INTERVAL '3 days', NOW() - INTERVAL '3 days');

-- ============================================
-- RETURN REQUESTS
-- ============================================
-- Alice has a pending return for the headphones
INSERT INTO return_requests (order_id, user_id, reason, condition, status, admin_notes, created_at, updated_at) VALUES
    (1, 3, 'The noise cancellation feature is not working as expected. The left ear cup produces a buzzing sound when ANC is enabled.', 'defective', 'pending', NULL, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days');

-- Bob has an approved return for the AirPods
INSERT INTO return_requests (order_id, user_id, reason, condition, status, admin_notes, created_at, updated_at) VALUES
    (3, 4, 'Received the wrong color variant. I ordered the white version but received the black one. The product is still sealed in original packaging.', 'unopened', 'approved', 'Verified order details. Wrong color shipped. Approved for full refund.', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days');
