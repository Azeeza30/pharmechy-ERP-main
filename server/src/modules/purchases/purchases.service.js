import pool from '../../config/database.js';

export const getAllPurchases = async (query = {}) => {
  const [rows] = await pool.execute(`
    SELECT p.*, s.company_name as supplier_name, u.full_name as created_by_name 
    FROM purchases p 
    JOIN suppliers s ON p.supplier_id = s.id 
    JOIN users u ON p.created_by = u.id 
    ORDER BY p.created_at DESC
  `);
  return rows;
};

export const getPurchaseById = async (id) => {
  const [purchases] = await pool.execute(`
    SELECT p.*, s.company_name as supplier_name, u.full_name as created_by_name 
    FROM purchases p 
    JOIN suppliers s ON p.supplier_id = s.id 
    JOIN users u ON p.created_by = u.id 
    WHERE p.id = ?
  `, [id]);
  
  if (purchases.length === 0) throw new Error('Purchase not found');
  
  const [items] = await pool.execute(`
    SELECT pi.*, m.name as medicine_name 
    FROM purchase_items pi 
    JOIN medicines m ON pi.medicine_id = m.id 
    WHERE pi.purchase_id = ?
  `, [id]);
  
  return { ...purchases[0], items };
};

export const createPurchase = async (data, userId) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const { supplier_id, items, expected_date, notes } = data;
    const po_number = `PO-${Date.now()}`;
    
    let subtotal = 0;
    
    for (const item of items) {
      subtotal += item.unit_cost * item.quantity;
    }
    
    const [purchaseResult] = await connection.execute(
      `INSERT INTO purchases (po_number, supplier_id, created_by, status, subtotal, total_amount, expected_date, notes)
       VALUES (?, ?, ?, 'DRAFT', ?, ?, ?, ?)`,
      [po_number, supplier_id, userId, subtotal, subtotal, expected_date || null, notes || null]
    );
    
    const purchaseId = purchaseResult.insertId;
    
    for (const item of items) {
      await connection.execute(
        `INSERT INTO purchase_items (purchase_id, medicine_id, quantity, unit_cost, total_cost)
         VALUES (?, ?, ?, ?, ?)`,
        [purchaseId, item.medicine_id, item.quantity, item.unit_cost, item.unit_cost * item.quantity]
      );
    }
    
    await connection.commit();
    return { id: purchaseId, po_number };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const updatePurchase = async (id, data) => {
  return { id, message: 'Purchase update not implemented completely yet' };
};

export const updatePurchaseStatus = async (id, status) => {
  if (!['DRAFT', 'SENT', 'FULFILLED', 'CANCELLED'].includes(status)) {
    throw new Error('Invalid status');
  }
  
  await pool.execute('UPDATE purchases SET status = ? WHERE id = ?', [status, id]);
  
  // If fulfilled, we should ideally add to inventory here in a real system.
  // For capstone simplicity, we can assume manual inventory entry or implement basic add.
  
  return { id, status, message: `Status updated to ${status}` };
};
