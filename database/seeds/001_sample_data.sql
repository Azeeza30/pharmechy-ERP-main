-- Insert Users
INSERT INTO users (email, password_hash, full_name, role, phone) VALUES 
('admin@medicore.com', '$2b$10$rS5PBIhpGxJNE5qHLl5AweVS9RHiDnZWjF3EO7zI.X3OkjF3FDqGi', 'Admin User', 'ADMIN', '1234567890'),
('sarah@medicore.com', '$2b$10$KxBxmRJQJHi8OjZYbv1Rn.HVwm7OX8HS3sYzRIcHEGPqK8b5XtPyW', 'Sarah Staff', 'STAFF', '1234567891'),
('supplier@pharma.com', '$2b$10$W6FuXEaB7LfXqRIFJSRVi.T5Hc3pZ.vxlGxA6D7F4ESjP8mUFMWPC', 'Supplier John', 'SUPPLIER', '1234567892');

-- Insert Suppliers
INSERT INTO suppliers (user_id, company_name, contact_person, email, phone, address, city) VALUES 
(3, 'PharmaCorp International', 'John Supplier', 'supplier@pharma.com', '1234567892', '123 Pharma St', 'New York'),
(NULL, 'Medi-Supply Corp', 'Jane Smith', 'jane@medisupply.com', '1234567893', '456 Supply Ave', 'Los Angeles'),
(NULL, 'LifeCare Pharmaceuticals', 'Bob Johnson', 'bob@lifecare.com', '1234567894', '789 Life Rd', 'Chicago'),
(NULL, 'Regional Medical Depot', 'Alice Brown', 'alice@regional.com', '1234567895', '321 Depot Blvd', 'Houston'),
(NULL, 'Pfizer Distribution', 'Charlie Green', 'charlie@pfizer.com', '1234567896', '654 Dist Pkwy', 'Phoenix');

-- Insert Medicines
INSERT INTO medicines (name, generic_name, sku, category, unit_price, cost_price, created_by) VALUES
('Amoxicillin', 'Amoxicillin Trihydrate', 'SKU-AMX-001', 'Antibiotics', 15.50, 10.00, 1),
('Ibuprofen', 'Ibuprofen', 'SKU-IBU-001', 'Pain Relief', 8.00, 5.00, 1),
('Aspirin', 'Acetylsalicylic Acid', 'SKU-ASP-001', 'Pain Relief', 6.00, 3.50, 1),
('Atorvastatin', 'Atorvastatin Calcium', 'SKU-ATO-001', 'Cardiovascular', 20.00, 15.00, 1),
('Metformin', 'Metformin HCL', 'SKU-MET-001', 'Diabetes', 12.00, 8.00, 1),
('Vitamin C', 'Ascorbic Acid', 'SKU-VIT-001', 'Vitamins', 10.00, 6.00, 1),
('Omeprazole', 'Omeprazole', 'SKU-OME-001', 'Antacids', 14.00, 9.50, 1),
('Albuterol', 'Albuterol Sulfate', 'SKU-ALB-001', 'Respiratory', 25.00, 18.00, 1),
('Hydrocortisone', 'Hydrocortisone', 'SKU-HYD-001', 'Dermatology', 9.00, 5.50, 1),
('Azithromycin', 'Azithromycin', 'SKU-AZI-001', 'Antibiotics', 22.00, 16.00, 1),
('Paracetamol', 'Acetaminophen', 'SKU-PAR-001', 'Pain Relief', 5.00, 2.50, 1),
('Lisinopril', 'Lisinopril', 'SKU-LIS-001', 'Cardiovascular', 18.00, 12.00, 1),
('Glipizide', 'Glipizide', 'SKU-GLI-001', 'Diabetes', 11.00, 7.00, 1),
('Vitamin D3', 'Cholecalciferol', 'SKU-VIT-002', 'Vitamins', 12.00, 7.50, 1),
('Pantoprazole', 'Pantoprazole Sodium', 'SKU-PAN-001', 'Antacids', 16.00, 11.00, 1),
('Fluticasone', 'Fluticasone Propionate', 'SKU-FLU-001', 'Respiratory', 30.00, 22.00, 1),
('Clotrimazole', 'Clotrimazole', 'SKU-CLO-001', 'Dermatology', 8.50, 5.00, 1),
('Ciprofloxacin', 'Ciprofloxacin', 'SKU-CIP-001', 'Antibiotics', 19.00, 13.50, 1),
('Naproxen', 'Naproxen', 'SKU-NAP-001', 'Pain Relief', 9.50, 6.00, 1),
('Amlodipine', 'Amlodipine Besylate', 'SKU-AML-001', 'Cardiovascular', 17.50, 11.50, 1),
('Insulin Glargine', 'Insulin Glargine', 'SKU-INS-001', 'Diabetes', 45.00, 35.00, 1),
('B-Complex', 'Vitamin B Complex', 'SKU-VIT-003', 'Vitamins', 14.50, 9.00, 1),
('Ranitidine', 'Ranitidine', 'SKU-RAN-001', 'Antacids', 13.00, 8.50, 1),
('Budesonide', 'Budesonide', 'SKU-BUD-001', 'Respiratory', 28.00, 20.00, 1),
('Ketoconazole', 'Ketoconazole', 'SKU-KET-001', 'Dermatology', 11.50, 7.50, 1);

-- Insert Inventory
INSERT INTO inventory (medicine_id, batch_number, quantity, expiry_date) VALUES
(1, 'BATCH-AMX-01', 100, DATE_ADD(CURDATE(), INTERVAL 365 DAY)),
(2, 'BATCH-IBU-01', 200, DATE_ADD(CURDATE(), INTERVAL 180 DAY)),
(3, 'BATCH-ASP-01', 50, DATE_ADD(CURDATE(), INTERVAL 10 DAY)), -- near expiry
(4, 'BATCH-ATO-01', 20, DATE_ADD(CURDATE(), INTERVAL 365 DAY)), -- low stock
(5, 'BATCH-MET-01', 0, DATE_ADD(CURDATE(), INTERVAL 365 DAY)), -- out of stock
(6, 'BATCH-VIT-01', 150, DATE_SUB(CURDATE(), INTERVAL 10 DAY)), -- expired
(7, 'BATCH-OME-01', 120, DATE_ADD(CURDATE(), INTERVAL 200 DAY)),
(8, 'BATCH-ALB-01', 80, DATE_ADD(CURDATE(), INTERVAL 300 DAY)),
(9, 'BATCH-HYD-01', 30, DATE_ADD(CURDATE(), INTERVAL 400 DAY)), -- low stock
(10, 'BATCH-AZI-01', 90, DATE_ADD(CURDATE(), INTERVAL 150 DAY));

-- Generate Sales
INSERT INTO sales (sale_number, user_id, customer_name, subtotal, tax_amount, total_amount, payment_method, created_at)
SELECT 
    CONCAT('SALE-', 1000 + n),
    2,
    'Walk-in Customer',
    10.00 * (n % 5 + 1),
    1.00 * (n % 5 + 1),
    11.00 * (n % 5 + 1),
    CASE WHEN n % 3 = 0 THEN 'CARD' ELSE 'CASH' END,
    DATE_SUB(CURDATE(), INTERVAL n DAY)
FROM (
    SELECT a.N + b.N * 10 + 1 n
    FROM 
    (SELECT 0 AS N UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN 
    (SELECT 0 AS N UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5) b
    ORDER BY n
) num
WHERE num.n <= 50;

-- Generate Sale Items
INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, total_price)
SELECT 
    id,
    (id % 10) + 1,
    (id % 3) + 1,
    10.00,
    10.00 * ((id % 3) + 1)
FROM sales;

-- Insert Purchase Orders
INSERT INTO purchases (po_number, supplier_id, created_by, status, subtotal, total_amount) VALUES
('PO-001', 1, 1, 'FULFILLED', 1000.00, 1050.00),
('PO-002', 2, 1, 'FULFILLED', 500.00, 525.00),
('PO-003', 3, 1, 'FULFILLED', 750.00, 787.50),
('PO-004', 4, 1, 'FULFILLED', 1200.00, 1260.00),
('PO-005', 5, 1, 'SENT', 800.00, 840.00),
('PO-006', 1, 1, 'SENT', 600.00, 630.00),
('PO-007', 2, 1, 'DRAFT', 900.00, 945.00),
('PO-008', 3, 1, 'DRAFT', 1100.00, 1155.00),
('PO-009', 4, 1, 'DRAFT', 400.00, 420.00),
('PO-010', 5, 1, 'CANCELLED', 1500.00, 1575.00);

-- Insert Purchase Items
INSERT INTO purchase_items (purchase_id, medicine_id, quantity, unit_cost, total_cost)
SELECT 
    id,
    (id % 10) + 1,
    50,
    10.00,
    500.00
FROM purchases;

-- Insert Alerts
INSERT INTO alerts (type, medicine_id, inventory_id, message, severity) VALUES
('LOW_STOCK', 4, 4, 'Atorvastatin stock is low (20). Reorder recommended.', 'WARNING'),
('OUT_OF_STOCK', 5, 5, 'Metformin is out of stock!', 'CRITICAL'),
('NEAR_EXPIRY', 3, 3, 'Aspirin batch BATCH-ASP-01 is expiring in 10 days.', 'WARNING'),
('EXPIRED', 6, 6, 'Vitamin C batch BATCH-VIT-01 has expired.', 'CRITICAL');

-- Insert Audit Logs
INSERT INTO audit_log (user_id, action, entity_type, entity_id) VALUES
(1, 'LOGIN', 'USER', 1),
(2, 'LOGIN', 'USER', 2),
(1, 'CREATE', 'MEDICINE', 1),
(1, 'CREATE', 'INVENTORY', 1),
(2, 'CREATE', 'SALE', 1),
(2, 'CREATE', 'SALE', 2),
(1, 'CREATE', 'PURCHASE', 1),
(1, 'UPDATE', 'PURCHASE', 1);
