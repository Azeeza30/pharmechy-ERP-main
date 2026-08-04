import bcrypt from 'bcryptjs';
import pool from '../../config/database.js';

export const getAllUsers = async () => {
  const [rows] = await pool.execute(
    'SELECT id, email, full_name, role, phone, is_active, last_login, created_at, updated_at FROM users ORDER BY created_at DESC'
  );
  return rows;
};

export const getUserById = async (id) => {
  const [rows] = await pool.execute(
    'SELECT id, email, full_name, role, phone, is_active, last_login, created_at, updated_at FROM users WHERE id = ?',
    [id]
  );
  if (rows.length === 0) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

export const createUser = async (data) => {
  const { email, password, full_name, role, phone } = data;
  
  // Hash password
  const salt = await bcrypt.genSalt(10);
  const password_hash = await bcrypt.hash(password, salt);
  
  const [result] = await pool.execute(
    `INSERT INTO users (email, password_hash, full_name, role, phone)
     VALUES (?, ?, ?, ?, ?)`,
    [email, password_hash, full_name, role, phone || null]
  );
  
  return { id: result.insertId, email, full_name, role, phone };
};

export const updateUser = async (id, data) => {
  const fields = [];
  const values = [];
  
  // Don't update password here, usually requires a separate endpoint or special handling
  for (const [key, value] of Object.entries(data)) {
    if (key !== 'id' && key !== 'password' && key !== 'password_hash') {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  
  if (fields.length === 0) return { message: 'No fields to update' };
  
  values.push(id);
  const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
  
  await pool.execute(query, values);
  return { id, message: 'User updated successfully' };
};

export const toggleActive = async (id) => {
  const [rows] = await pool.execute('SELECT is_active FROM users WHERE id = ?', [id]);
  
  if (rows.length === 0) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  
  const currentStatus = rows[0].is_active;
  const newStatus = !currentStatus;
  
  await pool.execute('UPDATE users SET is_active = ? WHERE id = ?', [newStatus, id]);
  return { id, is_active: newStatus, message: 'User status updated successfully' };
};
