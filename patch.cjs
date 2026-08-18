const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');
content = content.replace(
  "{activeTab === 'leaderboard' && (",
  "{activeTab === 'database_admin' && currentUser.role === 'admin' && (<DatabaseAdmin />)}\n            {activeTab === 'leaderboard' && ("
);
fs.writeFileSync('src/App.tsx', content, 'utf-8');
