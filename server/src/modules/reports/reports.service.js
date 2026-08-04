import pool from '../../config/database.js';

export const getDashboardData = async () => {
  // Today's Sales
  const [todaySales] = await pool.execute(
    `SELECT COALESCE(SUM(total_amount), 0) as todaySalesTotal, COUNT(*) as todaySalesCount 
     FROM sales 
     WHERE DATE(created_at) = CURDATE() AND status != 'CANCELLED'`
  );

  // Total Stock Value
  const [stockValue] = await pool.execute(
    `SELECT COALESCE(SUM(i.quantity * m.cost_price), 0) as totalStockValue 
     FROM inventory i 
     JOIN medicines m ON i.medicine_id = m.id 
     WHERE i.status = 'IN_STOCK'`
  );

  // Low Stock & Expiring Soon
  const [lowStock] = await pool.execute(`SELECT COUNT(*) as count FROM inventory WHERE status = 'LOW_STOCK'`);
  const [expiringSoon] = await pool.execute(
    `SELECT COUNT(*) as count FROM inventory 
     WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 90 DAY)`
  );

  // Recent Activity
  const [recentActivity] = await pool.execute(
    `SELECT a.id, a.action, u.full_name as user, a.created_at as date, 'Completed' as status 
     FROM audit_log a 
     JOIN users u ON a.user_id = u.id 
     ORDER BY a.created_at DESC LIMIT 10`
  );

  // Sales Trend (Last 30 days)
  const [salesTrend] = await pool.execute(
    `SELECT DATE(created_at) as date, COALESCE(SUM(total_amount), 0) as sales 
     FROM sales 
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND status != 'CANCELLED' 
     GROUP BY DATE(created_at) ORDER BY date ASC`
  );

  // Category Breakdown
  const [categoryBreakdown] = await pool.execute(
    `SELECT m.category, COALESCE(SUM(si.total_price), 0) as value 
     FROM sale_items si 
     JOIN medicines m ON si.medicine_id = m.id 
     JOIN sales s ON si.sale_id = s.id
     WHERE s.status != 'CANCELLED'
     GROUP BY m.category`
  );

  // Alerts
  const [alerts] = await pool.execute(
    `SELECT id, type, message, severity, created_at as date, is_read as isRead FROM alerts WHERE is_read = 0 ORDER BY created_at DESC LIMIT 5`
  );

  return {
    todaySalesTotal: todaySales[0].todaySalesTotal,
    todaySalesCount: todaySales[0].todaySalesCount,
    totalStockValue: stockValue[0].totalStockValue,
    lowStockCount: lowStock[0].count,
    expiringSoonCount: expiringSoon[0].count,
    recentActivity,
    salesTrend,
    categoryBreakdown,
    alerts
  };
};

export const getDailySales = async (startDate, endDate) => {
  let query = `
    SELECT DATE(created_at) as date, COUNT(*) as sales_count, COALESCE(SUM(total_amount), 0) as total_revenue
    FROM sales
    WHERE status != 'CANCELLED'
  `;
  const params = [];
  
  if (startDate && endDate) {
    query += ' AND DATE(created_at) BETWEEN ? AND ?';
    params.push(startDate, endDate);
  }
  
  query += ' GROUP BY DATE(created_at) ORDER BY date DESC';
  
  const [rows] = await pool.execute(query, params);
  return rows;
};

export const getMonthlySales = async () => {
  const [rows] = await pool.execute(`
    SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as sales_count, COALESCE(SUM(total_amount), 0) as total_revenue
    FROM sales
    WHERE status != 'CANCELLED'
    GROUP BY DATE_FORMAT(created_at, '%Y-%m')
    ORDER BY month DESC
  `);
  return rows;
};

export const getStock = async () => {
  const [rows] = await pool.execute(`
    SELECT m.name, m.category, m.sku, COALESCE(SUM(i.quantity), 0) as total_quantity, m.unit_price, m.cost_price
    FROM medicines m
    LEFT JOIN inventory i ON m.id = i.medicine_id
    GROUP BY m.id
    ORDER BY total_quantity ASC
  `);
  return rows;
};

export const getExpired = async () => {
  const [rows] = await pool.execute(`
    SELECT m.name, i.batch_number, i.quantity, i.expiry_date, i.location
    FROM inventory i
    JOIN medicines m ON i.medicine_id = m.id
    WHERE i.expiry_date < CURDATE() OR i.status = 'EXPIRED'
    ORDER BY i.expiry_date DESC
  `);
  return rows;
};

export const getSupplierPurchases = async () => {
  const [rows] = await pool.execute(`
    SELECT s.company_name, COUNT(p.id) as purchase_count, COALESCE(SUM(p.total_amount), 0) as total_amount
    FROM suppliers s
    JOIN purchases p ON s.id = p.supplier_id
    WHERE p.status != 'CANCELLED'
    GROUP BY s.id
    ORDER BY total_amount DESC
  `);
  return rows;
};

export const exportReport = async (type, startDate, endDate, userId) => {
  // In a real implementation, this would generate a CSV and return a URL or file stream.
  // For now, we simulate generating a report record.
  
  let parameters = { type, startDate, endDate };
  
  const [result] = await pool.execute(
    'INSERT INTO reports (report_type, generated_by, parameters, file_path) VALUES (?, ?, ?, ?)',
    [type, userId, JSON.stringify(parameters), '/fake/path/report.csv']
  );
  
  return { id: result.insertId, message: 'Report generated successfully', url: '/fake/path/report.csv' };
};
