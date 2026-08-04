import pool from '../../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const getAllSales = async (query = {}) => {
  const [rows] = await pool.execute('SELECT s.*, u.full_name as cashier_name FROM sales s JOIN users u ON s.user_id = u.id ORDER BY s.created_at DESC LIMIT 100');
  return rows;
};

export const getTodaySales = async () => {
  const [rows] = await pool.execute('SELECT * FROM sales WHERE DATE(created_at) = CURDATE() ORDER BY created_at DESC');
  return rows;
};

export const getSaleById = async (id) => {
  const [sales] = await pool.execute('SELECT s.*, u.full_name as cashier_name FROM sales s JOIN users u ON s.user_id = u.id WHERE s.id = ?', [id]);
  if (sales.length === 0) {
    const error = new Error('Sale not found');
    error.statusCode = 404;
    throw error;
  }
  
  const [items] = await pool.execute(`
    SELECT si.*, m.name as medicine_name 
    FROM sale_items si 
    JOIN medicines m ON si.medicine_id = m.id 
    WHERE si.sale_id = ?
  `, [id]);
  
  return { ...sales[0], items };
};

export const getSaleReceipt = async (id) => {
  return await getSaleById(id); // Simplified for this capstone
};

export const createSale = async (data, userId) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { customer_name, payment_method, notes, items, discount_amount = 0, tax_amount = 0 } = data;
    const sale_number = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    let subtotal = 0;
    
    // Process items and check inventory
    for (const item of items) {
      const [meds] = await connection.execute('SELECT unit_price FROM medicines WHERE id = ?', [item.medicine_id]);
      if (meds.length === 0) throw new Error(`Medicine ID ${item.medicine_id} not found`);
      const unit_price = meds[0].unit_price;
      
      const itemTotal = unit_price * item.quantity;
      subtotal += itemTotal;
      item.unit_price = unit_price;
      item.total_price = itemTotal;

      // Deduct inventory - simplified logic (takes from oldest unexpired batch first)
      const [inventory] = await connection.execute(`
        SELECT id, quantity, reorder_level 
        FROM inventory 
        WHERE medicine_id = ? AND quantity > 0 AND expiry_date >= CURDATE()
        ORDER BY expiry_date ASC
      `, [item.medicine_id]);

      let remainingToDeduct = item.quantity;
      
      for (const batch of inventory) {
        if (remainingToDeduct <= 0) break;
        
        const deductAmt = Math.min(batch.quantity, remainingToDeduct);
        await connection.execute(
          'UPDATE inventory SET quantity = quantity - ? WHERE id = ?',
          [deductAmt, batch.id]
        );
        remainingToDeduct -= deductAmt;
        item.inventory_id = batch.id; // Record which batch was primarily used
      }

      if (remainingToDeduct > 0) {
        throw new Error(`Insufficient stock for medicine ID ${item.medicine_id}`);
      }
      
      // Check for low stock alert
      const [totalStock] = await connection.execute('SELECT COALESCE(SUM(quantity), 0) as total FROM inventory WHERE medicine_id = ?', [item.medicine_id]);
      const currentTotalStock = parseInt(totalStock[0].total, 10);
      
      const [medDetails] = await connection.execute('SELECT reorder_level FROM inventory WHERE medicine_id = ? LIMIT 1', [item.medicine_id]);
      const reorderLevel = medDetails.length > 0 ? medDetails[0].reorder_level : 50;

      if (currentTotalStock < reorderLevel) {
        await connection.execute(
          'INSERT INTO alerts (type, medicine_id, message, severity) VALUES (?, ?, ?, ?)',
          ['LOW_STOCK', item.medicine_id, `Stock dropped below reorder level (${reorderLevel}). Current stock: ${currentTotalStock}`, 'WARNING']
        );
      }
    }

    const total_amount = subtotal - discount_amount + tax_amount;

    const [saleResult] = await connection.execute(
      `INSERT INTO sales (sale_number, user_id, customer_name, subtotal, discount_amount, tax_amount, total_amount, payment_method, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [sale_number, userId, customer_name || 'Walk-in Customer', subtotal, discount_amount, tax_amount, total_amount, payment_method, notes || null]
    );

    const saleId = saleResult.insertId;

    for (const item of items) {
      await connection.execute(
        `INSERT INTO sale_items (sale_id, medicine_id, inventory_id, quantity, unit_price, total_price)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [saleId, item.medicine_id, item.inventory_id || null, item.quantity, item.unit_price, item.total_price]
      );
    }

    await connection.commit();
    return { id: saleId, sale_number, total_amount };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
