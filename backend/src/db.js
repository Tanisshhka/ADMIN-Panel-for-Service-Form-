import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "gateway01.ap-southeast-1.prod.alicloud.tidbcloud.com",
  port: 4000,
  user: "4REMW5aV6Y8kMnY.root",
  password: "7rGmyfUE06LskU5P",
  database: "test",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: {
    rejectUnauthorized: true,
  },
  multipleStatements: true,
});

const db = {
  pool,

  // Execute raw query (for SELECT/INSERT/UPDATE/DELETE)
  async execute(sql, params = []) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(sql, params);
      return result;
    } finally {
      connection.release();
    }
  },

  // Execute and return single row
  async get(sql, params = []) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(sql, params);
      return rows?.[0] || null;
    } finally {
      connection.release();
    }
  },

  // Execute and return all rows
  async all(sql, params = []) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(sql, params);
      return rows || [];
    } finally {
      connection.release();
    }
  },

  // Prepare statement wrapper for compatibility with route files
  prepare(sql) {
    return {
      get: async (params = {}) => {
        const [paramArray, paramObject] = Array.isArray(params)
          ? [params, {}]
          : [[], params];

        // Convert named parameters to positional for MySQL
        let finalSql = sql;
        let finalParams = paramArray.length > 0 ? paramArray : [];

        if (Object.keys(paramObject).length > 0) {
          const keys = Object.keys(paramObject);
          finalParams = keys.map((key) => paramObject[key]);

          // Replace @param or :param with ?
          finalSql = sql.replace(/@\w+|:\w+/g, "?");
        }

        return await db.get(finalSql, finalParams);
      },

      all: async (params = {}) => {
        const [paramArray, paramObject] = Array.isArray(params)
          ? [params, {}]
          : [[], params];

        let finalSql = sql;
        let finalParams = paramArray.length > 0 ? paramArray : [];

        if (Object.keys(paramObject).length > 0) {
          const keys = Object.keys(paramObject);
          finalParams = keys.map((key) => paramObject[key]);
          finalSql = sql.replace(/@\w+|:\w+/g, "?");
        }

        return await db.all(finalSql, finalParams);
      },

      run: async (params = {}) => {
        const [paramArray, paramObject] = Array.isArray(params)
          ? [params, {}]
          : [[], params];

        let finalSql = sql;
        let finalParams = paramArray.length > 0 ? paramArray : [];

        if (Object.keys(paramObject).length > 0) {
          const keys = Object.keys(paramObject);
          finalParams = keys.map((key) => paramObject[key]);
          finalSql = sql.replace(/@\w+|:\w+/g, "?");
        }

        return await db.execute(finalSql, finalParams);
      },
    };
  },
};

// Initialize schema on startup
async function createSchema() {
  const connection = await pool.getConnection();
  try {
    await connection.query("SET FOREIGN_KEY_CHECKS = 0;");
    const dropTables = [
      'recent_activity',
      'vendor_performance',
      'workflow_distribution',
      'revenue_data',
      'submission_trends',
      'templates',
      'form_groups',
      'forms',
      'workflow_nodes',
      'audit_logs',
      'submissions',
      'transactions',
      'vendors',
      'notifications',
      'documents',
      'businesses',
      'sessions',
      'users',
      'notification_snapshots',
    ];

    for (const table of dropTables) {
      await connection.query(`DROP TABLE IF EXISTS \`${table}\`;`);
    }
    await connection.query("SET FOREIGN_KEY_CHECKS = 1;");

    // Create tables fresh
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        business_name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PRIMARY KEY,
        token TEXT NOT NULL,
        user_id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
        created_at DATETIME NOT NULL,
        expires_at DATETIME
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS businesses (
        id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PRIMARY KEY,
        user_id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
        business_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        verification_status VARCHAR(50) NOT NULL,
        verification_progress INT NOT NULL,
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PRIMARY KEY,
        business_id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
        document_type VARCHAR(100) NOT NULL,
        document_name VARCHAR(255) NOT NULL,
        file_url VARCHAR(500) NOT NULL,
        file_type VARCHAR(50) NOT NULL,
        file_size INT NOT NULL,
        status VARCHAR(50) NOT NULL,
        expiry_date DATE,
        remarks TEXT,
        uploaded_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PRIMARY KEY,
        user_id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
        type VARCHAR(50) NOT NULL,
        event_type VARCHAR(100),
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        time VARCHAR(100),
        is_read INT NOT NULL DEFAULT 0,
        meta JSON,
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS app_settings (
        setting_key VARCHAR(100) PRIMARY KEY,
        value JSON NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS vendors (
        id CHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        designation VARCHAR(255),
        photo VARCHAR(50),
        active_tasks INT NOT NULL,
        approval_rate INT NOT NULL,
        avg_response_time VARCHAR(50),
        status VARCHAR(50),
        department VARCHAR(100)
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id CHAR(36) PRIMARY KEY,
        order_id VARCHAR(50),
        customer VARCHAR(255),
        form VARCHAR(255),
        amount INT,
        status VARCHAR(50),
        date DATE,
        payment_method VARCHAR(100)
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS submissions (
        id CHAR(36) PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        form_name VARCHAR(255) NOT NULL,
        submission_date DATE,
        payment_status VARCHAR(50),
        workflow_status VARCHAR(50),
        current_vendor VARCHAR(255),
        amount INT
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id CHAR(36) PRIMARY KEY,
        user VARCHAR(255),
        action VARCHAR(255),
        timestamp DATETIME,
        module VARCHAR(100),
        details TEXT
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS workflow_nodes (
        id CHAR(36) PRIMARY KEY,
        label VARCHAR(255),
        status VARCHAR(50),
        assignee VARCHAR(255)
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS forms (
        id CHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        fields JSON,
        submissions INT NOT NULL DEFAULT 0,
        status VARCHAR(50),
        created_at DATETIME,
        updated_at DATETIME
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS form_groups (
        id CHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        form_ids JSON
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS templates (
        id CHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        description TEXT,
        usage_count INT DEFAULT 0,
        last_modified DATETIME,
        gradient VARCHAR(100)
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS submission_trends (
        id INT AUTO_INCREMENT PRIMARY KEY,
        month VARCHAR(20),
        submissions INT,
        approvals INT,
        rejections INT
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS revenue_data (
        id INT AUTO_INCREMENT PRIMARY KEY,
        month VARCHAR(20),
        revenue INT,
        expenses INT
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS workflow_distribution (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255),
        value INT,
        color VARCHAR(50)
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS vendor_performance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255),
        performance INT
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS recent_activity (
        id CHAR(36) PRIMARY KEY,
        type VARCHAR(50),
        message TEXT,
        time VARCHAR(100),
        user VARCHAR(255),
        avatar VARCHAR(50)
      );
    `);

    console.log("✓ TiDB Cloud schema created/verified");
  } catch (err) {
    console.error("Schema error:", err.message);
  } finally {
    connection.release();
  }
}

await createSchema();

export default db;
