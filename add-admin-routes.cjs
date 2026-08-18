const fs = require('fs');

let server = fs.readFileSync('server.ts', 'utf-8');

const adminRoutes = `
// ==================== DB ADMIN ROUTES ====================
import { sql } from 'drizzle-orm';

app.get('/api/admin-db/tables', async (req, res) => {
  try {
    const result = await db.execute(sql\`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    \`);
    res.json({ tables: result.rows.map(r => r.table_name) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin-db/query', async (req, res) => {
  const { query, params } = req.body;
  try {
    const result = await db.execute(sql.raw(query));
    res.json({ rows: result.rows, fields: result.fields });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

`;

server = server.replace('// ==================== VITE & SERVER START ====================', adminRoutes + '\n// ==================== VITE & SERVER START ====================');

fs.writeFileSync('server.ts', server, 'utf-8');
console.log('Admin routes added');
