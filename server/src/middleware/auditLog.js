import pool from '../config/database.js';

export const auditLog = async (userId, action, entityType, entityId, oldValues = null, newValues = null, ipAddress = null) => {
  try {
    const query = `
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, old_values, new_values, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await pool.execute(query, [
      userId,
      action,
      entityType,
      entityId,
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null,
      ipAddress
    ]);
  } catch (error) {
    console.error('Audit Log Error:', error);
  }
};

export const auditLogMiddleware = (action, entityType) => {
  return async (req, res, next) => {
    // Capture the original json method
    const originalJson = res.json;
    
    res.json = function (body) {
      // Restore original method to avoid multiple calls
      res.json = originalJson;
      
      // If request was successful (2xx), log it
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // Find entityId from body or params
        let entityId = null;
        if (body && body.id) entityId = body.id;
        else if (req.params.id) entityId = req.params.id;

        auditLog(
          req.user ? req.user.id : null,
          action,
          entityType,
          entityId,
          null, // For deeper old/new values tracking, would need custom logic per route
          ['POST', 'PUT', 'PATCH'].includes(req.method) ? req.body : null,
          req.ip
        );
      }
      
      return originalJson.call(this, body);
    };
    next();
  };
};
