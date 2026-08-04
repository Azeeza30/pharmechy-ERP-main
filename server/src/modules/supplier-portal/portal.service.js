import pool from '../../config/database.js';

const getSupplierIdByUserId = async (userId) => {
  const [suppliers] = await pool.execute('SELECT id FROM suppliers WHERE user_id = ?', [userId]);
  if (suppliers.length === 0) {
    const error = new Error('Supplier profile not found');
    error.statusCode = 404;
    throw error;
  }
  return suppliers[0].id;
};

export const getOrdersForSupplier = async (userId) => {
  const supplierId = await getSupplierIdByUserId(userId);
  
  const [rows] = await pool.execute(
    'SELECT id, po_number, status, subtotal, tax_amount, total_amount, expected_date, created_at FROM purchases WHERE supplier_id = ? ORDER BY created_at DESC',
    [supplierId]
  );
  
  return rows;
};

export const getOrderDetails = async (orderId, userId) => {
  const supplierId = await getSupplierIdByUserId(userId);
  
  const [purchases] = await pool.execute(
    'SELECT * FROM purchases WHERE id = ? AND supplier_id = ?',
    [orderId, supplierId]
  );
  
  if (purchases.length === 0) {
    const error = new Error('Order not found or access denied');
    error.statusCode = 404;
    throw error;
  }
  
  const order = purchases[0];
  
  const [items] = await pool.execute(
    `SELECT pi.*, m.name, m.sku 
     FROM purchase_items pi
     JOIN medicines m ON pi.medicine_id = m.id
     WHERE pi.purchase_id = ?`,
    [orderId]
  );
  
  order.items = items;
  return order;
};

export const updateOrderStatus = async (orderId, userId, status) => {
  if (status !== 'FULFILLED') {
    const error = new Error('Suppliers can only mark orders as FULFILLED');
    error.statusCode = 400;
    throw error;
  }
  
  const supplierId = await getSupplierIdByUserId(userId);
  
  const [purchases] = await pool.execute(
    'SELECT status FROM purchases WHERE id = ? AND supplier_id = ?',
    [orderId, supplierId]
  );
  
  if (purchases.length === 0) {
    const error = new Error('Order not found or access denied');
    error.statusCode = 404;
    throw error;
  }
  
  if (purchases[0].status !== 'SENT') {
    const error = new Error('Only SENT orders can be marked as FULFILLED');
    error.statusCode = 400;
    throw error;
  }
  
  await pool.execute(
    'UPDATE purchases SET status = ?, received_date = CURDATE() WHERE id = ?',
    [status, orderId]
  );
  
  return { message: 'Order status updated successfully' };
};

export const getProfile = async (userId) => {
  const [rows] = await pool.execute(
    'SELECT * FROM suppliers WHERE user_id = ?',
    [userId]
  );
  
  if (rows.length === 0) {
    const error = new Error('Supplier profile not found');
    error.statusCode = 404;
    throw error;
  }
  
  return rows[0];
};
