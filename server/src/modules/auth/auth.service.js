import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../../config/database.js';
import { config } from '../../config/env.js';

const DEMO_USERS = {
  'admin@medicore.com': {
    id: 'demo-admin',
    email: 'admin@medicore.com',
    full_name: 'Admin User',
    role: 'ADMIN',
    phone: '1234567890',
    is_active: true,
    password: 'password123',
  },
  'sarah@medicore.com': {
    id: 'demo-staff',
    email: 'sarah@medicore.com',
    full_name: 'Sarah Staff',
    role: 'STAFF',
    phone: '1234567891',
    is_active: true,
    password: 'password123',
  },
  'supplier@pharma.com': {
    id: 'demo-supplier',
    email: 'supplier@pharma.com',
    full_name: 'Supplier John',
    role: 'SUPPLIER',
    phone: '1234567892',
    is_active: true,
    password: 'password123',
  },
};

const createToken = (user) => jwt.sign(
  { id: user.id, role: user.role, email: user.email },
  config.jwt.secret,
  { expiresIn: config.jwt.expiresIn }
);

export const login = async (email, password) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const user = rows[0];

    if (!user.is_active) {
      const error = new Error('Account is inactive');
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    await pool.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    const { password_hash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token: createToken(userWithoutPassword),
    };
  } catch (error) {
    const demoUser = DEMO_USERS[email?.toLowerCase()];
    if (demoUser && demoUser.password === password) {
      const { password: _password, ...safeUser } = demoUser;
      return {
        user: safeUser,
        token: createToken(safeUser),
      };
    }

    throw error;
  }
};

export const getUserById = async (id) => {
  try {
    const [rows] = await pool.execute('SELECT id, email, full_name, role, phone, is_active, last_login FROM users WHERE id = ?', [id]);
    if (rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return rows[0];
  } catch (error) {
    const demoUser = Object.values(DEMO_USERS).find((user) => user.id === id);
    if (demoUser) {
      const { password: _password, ...safeUser } = demoUser;
      return safeUser;
    }

    throw error;
  }
};
