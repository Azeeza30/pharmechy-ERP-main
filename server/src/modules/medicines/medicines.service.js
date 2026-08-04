import pool from '../../config/database.js';

export const getAllMedicines = async (query = {}) => {
  let sql = 'SELECT m.*, COALESCE(SUM(i.quantity), 0) as total_stock FROM medicines m LEFT JOIN inventory i ON m.id = i.medicine_id';
  const params = [];
  
  if (query.search) {
    sql += ' WHERE m.name LIKE ? OR m.generic_name LIKE ? OR m.sku LIKE ?';
    const searchTerm = `%${query.search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }
  
  sql += ' GROUP BY m.id ORDER BY m.name ASC';
  const [rows] = await pool.execute(sql, params);
  return rows;
};

export const getStats = async () => {
  const [total] = await pool.execute('SELECT COUNT(*) as count FROM medicines');
  const [active] = await pool.execute('SELECT COUNT(*) as count FROM medicines WHERE is_active = TRUE');
  return {
    total: total[0].count,
    active: active[0].count
  };
};

export const getCategories = async () => {
  const [rows] = await pool.execute('SELECT DISTINCT category FROM medicines ORDER BY category');
  return rows.map(r => r.category);
};

export const getMedicineById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM medicines WHERE id = ?', [id]);
  if (rows.length === 0) {
    const error = new Error('Medicine not found');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

export const createMedicine = async (data, userId) => {
  const { name, generic_name, sku, category, dosage_form, strength, unit_price, cost_price, manufacturer, description, requires_prescription } = data;
  
  const [result] = await pool.execute(
    `INSERT INTO medicines (name, generic_name, sku, category, dosage_form, strength, unit_price, cost_price, manufacturer, description, requires_prescription, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, generic_name, sku, category, dosage_form, strength, unit_price, cost_price, manufacturer, description, requires_prescription || false, userId]
  );
  
  return { id: result.insertId, ...data };
};

export const updateMedicine = async (id, data) => {
  const fields = [];
  const values = [];
  
  for (const [key, value] of Object.entries(data)) {
    if (key !== 'id') {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  
  if (fields.length === 0) return { message: 'No fields to update' };
  
  values.push(id);
  const query = `UPDATE medicines SET ${fields.join(', ')} WHERE id = ?`;
  
  await pool.execute(query, values);
  return { id, ...data };
};

export const deleteMedicine = async (id) => {
  // Soft delete
  await pool.execute('UPDATE medicines SET is_active = FALSE WHERE id = ?', [id]);
  return { message: 'Medicine deactivated successfully' };
};
