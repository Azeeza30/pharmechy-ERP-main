import pool from '../../config/database.js';

export const getAllInventory = async (query = {}) => {
  const [rows] = await pool.execute(`
    SELECT i.*, m.name as medicine_name, m.sku 
    FROM inventory i 
    JOIN medicines m ON i.medicine_id = m.id 
    ORDER BY i.expiry_date ASC
  `);
  return rows;
};

export const getExpiryTracker = async () => {
  const [rows] = await pool.execute(`
    SELECT i.*, m.name as medicine_name 
    FROM inventory i 
    JOIN medicines m ON i.medicine_id = m.id 
    WHERE i.quantity > 0 AND i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY)
    ORDER BY i.expiry_date ASC
  `);
  return rows;
};

export const getAlerts = async () => {
  const [rows] = await pool.execute('SELECT * FROM alerts ORDER BY is_read ASC, created_at DESC LIMIT 50');
  return rows;
};

export const updateInventory = async (id, data) => {
  const { quantity, reorder_level, status } = data;
  const updates = [];
  const params = [];
  
  if (quantity !== undefined) { updates.push('quantity = ?'); params.push(quantity); }
  if (reorder_level !== undefined) { updates.push('reorder_level = ?'); params.push(reorder_level); }
  if (status !== undefined) { updates.push('status = ?'); params.push(status); }
  
  if (updates.length === 0) return { message: 'No updates provided' };
  
  params.push(id);
  await pool.execute(`UPDATE inventory SET ${updates.join(', ')} WHERE id = ?`, params);
  
  return { id, message: 'Inventory updated successfully' };
};

export const markAlertRead = async (id) => {
  await pool.execute('UPDATE alerts SET is_read = TRUE WHERE id = ?', [id]);
  return { message: 'Alert marked as read' };
};

export const disposeBatch = async (id) => {
  await pool.execute("UPDATE inventory SET quantity = 0, status = 'EXPIRED' WHERE id = ?", [id]);
  return { message: 'Batch disposed successfully' };
};
