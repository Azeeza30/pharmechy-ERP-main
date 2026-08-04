import pool from '../../config/database.js';

export const getAllSuppliers = async (query = {}) => {
  const [rows] = await pool.execute('SELECT * FROM suppliers ORDER BY company_name ASC');
  return rows;
};

export const getSupplierById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM suppliers WHERE id = ?', [id]);
  if (rows.length === 0) throw new Error('Supplier not found');
  return rows[0];
};

export const createSupplier = async (data) => {
  const { company_name, contact_person, email, phone, address, city } = data;
  
  const [result] = await pool.execute(
    'INSERT INTO suppliers (company_name, contact_person, email, phone, address, city) VALUES (?, ?, ?, ?, ?, ?)',
    [company_name, contact_person || null, email || null, phone || null, address || null, city || null]
  );
  
  return { id: result.insertId, ...data };
};

export const updateSupplier = async (id, data) => {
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
  await pool.execute(`UPDATE suppliers SET ${fields.join(', ')} WHERE id = ?`, values);
  return { id, ...data };
};

export const deleteSupplier = async (id) => {
  await pool.execute("UPDATE suppliers SET status = 'INACTIVE' WHERE id = ?", [id]);
  return { message: 'Supplier deactivated successfully' };
};
