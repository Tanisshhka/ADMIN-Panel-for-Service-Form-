import mysql from "mysql2/promise";

(async () => {
  const pool = mysql.createPool({
    host: "gateway01.ap-southeast-1.prod.alicloud.tidbcloud.com",
    port: 4000,
    user: "4REMW5aV6Y8kMnY.root",
    password: "7rGmyfUE06LskU5P",
    database: "test",
    ssl: { rejectUnauthorized: true },
    multipleStatements: true,
  });

  const conn = await pool.getConnection();
  try {
    const [tables] = await conn.query("SHOW TABLES");
    console.log('TABLES', tables.map(r => Object.values(r)[0]).sort().join(', '));
    const names = ['vendors','transactions','submissions','audit_logs','forms','form_groups','templates'];
    for (const t of names) {
      try {
        const [rows] = await conn.query(`SHOW CREATE TABLE \`${t}\``);
        console.log('---', t, rows[0]['Create Table'].slice(0,400));
      } catch (e) {
        console.log('---', t, 'MISSING', e.message);
      }
    }
  } catch (e) {
    console.error(e.message);
  } finally {
    await conn.release();
    await pool.end();
  }
})();
