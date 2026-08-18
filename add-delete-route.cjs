const fs = require('fs');
let server = fs.readFileSync('server.ts', 'utf-8');

const deleteRoute = `
app.delete('/api/admin-db/tables/:tableName/rows/:id', async (req, res) => {
  const { tableName, id } = req.params;
  try {
    await db.execute(sql\`DELETE FROM \${sql.identifier(tableName)} WHERE id = \${id}\`);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
`;

if (!server.includes('app.delete(\'/api/admin-db/tables')) {
  server = server.replace('// ==================== VITE & SERVER START ====================', deleteRoute + '\n// ==================== VITE & SERVER START ====================');
  fs.writeFileSync('server.ts', server, 'utf-8');
  console.log('Delete route added');
} else {
  console.log('Delete route already exists');
}
