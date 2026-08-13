-- Demo credentials (also documented in README.md):
--   Admin: admin@pilotbooking.com / Admin@123
--   Owner: owner@pilotbooking.com / Owner@123
-- ============================================================
-- Users
INSERT INTO users (full_name, email, password, phone, role, active, created_by, created_at, is_deleted) VALUES
                                                                                                            ('System Administrator', 'admin@pilotbooking.com', '$2b$10$rqd0oehudFU.fhUJxlSaGenfw8YWhlLL9GiF4x5Zhe.WaSWAjEUY2', '01700000000', 'ADMIN', true, 'system', NOW(), false),
                                                                                                            ('Karim Hasan', 'owner@pilotbooking.com', '$2b$10$apU6cX1yAPRZba.GqxL1L.2TJ1c5Y4RM7/z5HauCYVD/SB6ETfn2e', '01800000001', 'OWNER', true, 'system', NOW(), false),
                                                                                                            ('Fatima Rahman', 'fatima.owner@pilotbooking.com', '$2b$10$apU6cX1yAPRZba.GqxL1L.2TJ1c5Y4RM7/z5HauCYVD/SB6ETfn2e', '01800000002', 'OWNER', true, 'system', NOW(), false);

-- Vessels/Vehicles
INSERT INTO vessels (owner_id, name, registration_number, type, description, status, created_by, created_at, is_deleted) VALUES
                                                                                                                             (2, 'MV Padma Star', 'REG-VS-1001', 'Cargo Ship', '5000 DWT cargo vessel', 'APPROVED', 'system', NOW(), false),
                                                                                                                             (2, 'Truck DHK-4521', 'REG-VH-2002', 'Cargo Truck', '10-wheeler cargo truck', 'PENDING', 'system', NOW(), false),
                                                                                                                             (3, 'MV Chandpur Ferry', 'REG-VS-1003', 'Ferry', 'Passenger and cargo ferry', 'APPROVED', 'system', NOW(), false);

-- Routes
INSERT INTO routes (origin, destination, service_fee, active, description, created_by, created_at, is_deleted) VALUES
                                                                                                                   ('Chattogram Port', 'Mongla Port', 15000.00, true, 'Standard sea pilot escort route', 'system', NOW(), false),
                                                                                                                   ('Dhaka', 'Chattogram', 5000.00, true, 'Highway pilot/escort service route', 'system', NOW(), false),
                                                                                                                   ('Barisal', 'Khulna', 8000.00, true, 'River route pilot service', 'system', NOW(), false);

-- Pilots / Service Providers
INSERT INTO pilots (full_name, license_number, phone, email, available, created_by, created_at, is_deleted) VALUES
                                                                                                                ('Captain Rafiqul Islam', 'LIC-PL-001', '01911111111', 'rafiqul.pilot@pilotbooking.com', true, 'system', NOW(), false),
                                                                                                                ('Captain Shirin Akter', 'LIC-PL-002', '01911111112', 'shirin.pilot@pilotbooking.com', true, 'system', NOW(), false),
                                                                                                                ('Mohammad Al Amin', 'LIC-PL-003', '01911111113', 'alamin.pilot@pilotbooking.com', true, 'system', NOW(), false);

-- Coupons (issued by admin to owners)
INSERT INTO coupons (code, owner_id, amount, expiry_date, status, created_by, created_at, is_deleted) VALUES
                                                                                                          ('CPN-DEMO0001', 2, 20000.00, CURRENT_DATE + INTERVAL '90 days', 'ACTIVE', 'system', NOW(), false),
                                                                                                          ('CPN-DEMO0002', 2, 3000.00, CURRENT_DATE + INTERVAL '90 days', 'ACTIVE', 'system', NOW(), false),
                                                                                                          ('CPN-DEMO0003', 3, 10000.00, CURRENT_DATE + INTERVAL '90 days', 'ACTIVE', 'system', NOW(), false);

-- ============================================================
-- Central, DB-managed role authorization rules.
-- AccessControlInterceptor reads this table on every request instead of
-- using @PreAuthorize/hasRole in controllers. Manage these at runtime via
-- /api/access-rules (ADMIN only). A request whose path+method matches no
-- active rule here simply requires "authenticated" (enforced by
-- SecurityConfig) with no extra role restriction.
-- ============================================================
INSERT INTO access_rules (path_pattern, http_method, allowed_roles, priority, active, description, created_by, created_at, is_deleted) VALUES

-- Vessel/vehicle management
('/api/vessels',                 'POST',  'OWNER', 0, true, 'Owner adds a vessel/vehicle',            'system', NOW(), false),
('/api/vessels/my',              'GET',   'OWNER', 0, true, 'Owner lists own vessels/vehicles',        'system', NOW(), false),
('/api/vessels/my/approved',     'GET',   'OWNER', 0, true, 'Owner lists own approved vessels',        'system', NOW(), false),
('/api/vessels',                 'GET',   'ADMIN', 0, true, 'Admin lists all vessels/vehicles',         'system', NOW(), false),
('/api/vessels/pending',         'GET',   'ADMIN', 0, true, 'Admin lists pending vessels/vehicles',     'system', NOW(), false),
('/api/vessels/*/approve',       'PATCH', 'ADMIN', 1, true, 'Admin approves a vessel/vehicle',          'system', NOW(), false),
('/api/vessels/*/reject',        'PATCH', 'ADMIN', 1, true, 'Admin rejects a vessel/vehicle',           'system', NOW(), false),

-- Route management (create/modify is ADMIN only; browsing active routes is open to any authenticated user)
('/api/routes',                  'POST',  'ADMIN', 0, true, 'Admin creates a route',                    'system', NOW(), false),
('/api/routes',                  'GET',   'ADMIN', 0, true, 'Admin lists all routes',                   'system', NOW(), false),
('/api/routes/*',                'PUT',   'ADMIN', 1, true, 'Admin updates a route',                    'system', NOW(), false),
('/api/routes/*/activate',       'PATCH', 'ADMIN', 2, true, 'Admin activates a route',                  'system', NOW(), false),
('/api/routes/*/deactivate',     'PATCH', 'ADMIN', 2, true, 'Admin deactivates a route',                'system', NOW(), false),

-- Pilot/service provider management (ADMIN only)
('/api/pilots/**',               'ANY',   'ADMIN', 0, true, 'Admin manages pilots/service providers',   'system', NOW(), false),

-- Coupon management
('/api/coupons/issue',           'POST',  'ADMIN', 1, true, 'Admin issues a coupon',                    'system', NOW(), false),
('/api/coupons',                 'GET',   'ADMIN', 0, true, 'Admin lists all coupons',                  'system', NOW(), false),
('/api/coupons/my',              'GET',   'OWNER', 0, true, 'Owner lists own coupons',                  'system', NOW(), false),

-- Booking flow
('/api/bookings',                'POST',  'OWNER', 0, true, 'Owner creates a booking',                  'system', NOW(), false),
('/api/bookings/*/pay',          'POST',  'OWNER', 1, true, 'Owner pays a booking with a coupon',       'system', NOW(), false),
('/api/bookings/my',             'GET',   'OWNER', 0, true, 'Owner lists own bookings',                  'system', NOW(), false),
('/api/bookings',                'GET',   'ADMIN', 0, true, 'Admin lists all bookings',                  'system', NOW(), false),
('/api/bookings/*/approve',      'PATCH', 'ADMIN', 1, true, 'Admin approves + assigns a pilot',         'system', NOW(), false),
('/api/bookings/*/reject',       'PATCH', 'ADMIN', 1, true, 'Admin rejects a booking',                   'system', NOW(), false),
('/api/bookings/*/complete',     'PATCH', 'ADMIN', 1, true, 'Admin marks a booking completed',           'system', NOW(), false),

-- Admin reporting + central access-rule management itself
('/api/admin/**',                'ANY',   'ADMIN', 0, true, 'Admin dashboard/reporting endpoints',       'system', NOW(), false),
('/api/access-rules/**',         'ANY',   'ADMIN', 0, true, 'Managing central access rules is ADMIN-only', 'system', NOW(), false);