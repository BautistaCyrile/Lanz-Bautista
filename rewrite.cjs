const fs = require('fs');

const code = `import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { eq, desc, asc, and } from 'drizzle-orm';
import * as schema from './src/db/schema.ts';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// ==================== API ROUTES ====================

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username) return res.status(400).json({ error: 'Username required' });
  
  const userList = await db.select().from(schema.users).where(eq(schema.users.username, username.toLowerCase()));
  const user = userList[0];

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  res.json({ user });
});

app.post('/api/auth/register', async (req, res) => {
  const { username, name, role, avatarColor, uid } = req.body;
  if (!username || !name || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const id = 'user-' + Date.now();
  
  try {
    const newUserList = await db.insert(schema.users).values({
      id,
      uid: uid || null,
      username: username.toLowerCase(),
      name,
      role,
      avatarColor: avatarColor || 'bg-blue-600',
      points: 0,
      tasksCompleted: 0,
      streak: 0,
    }).returning();
    
    res.json({ user: newUserList[0] });
  } catch (err: any) {
    res.status(400).json({ error: 'Username may already exist.' });
  }
});

app.get('/api/staff', async (req, res) => {
  const staff = await db.select().from(schema.users).where(eq(schema.users.role, 'staff'));
  res.json({ staff });
});

app.get('/api/chores', async (req, res) => {
  const allChores = await db.select().from(schema.chores).orderBy(desc(schema.chores.createdAt));
  res.json({ chores: allChores });
});

app.post('/api/chores', async (req, res) => {
  const chore = req.body;
  const id = 'chore-' + Date.now();
  
  const newChoreList = await db.insert(schema.chores).values({
    id,
    title: chore.title,
    description: chore.description,
    room: chore.room,
    assignedTo: chore.assignedTo,
    assignedToName: chore.assignedToName,
    dueDate: chore.dueDate,
    frequency: chore.frequency,
    priority: chore.priority,
    pointsReward: chore.pointsReward,
    estimatedMinutes: chore.estimatedMinutes,
    status: 'pending',
    checklist: chore.checklist || [],
    createdBy: chore.createdBy || 'admin'
  }).returning();
  
  res.json({ chore: newChoreList[0] });
});

app.put('/api/chores/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const updated = await db.update(schema.chores).set(updates).where(eq(schema.chores.id, id)).returning();
  if (!updated.length) return res.status(404).json({ error: 'Not found' });
  
  res.json({ chore: updated[0] });
});

app.delete('/api/chores/:id', async (req, res) => {
  const { id } = req.params;
  await db.delete(schema.chores).where(eq(schema.chores.id, id));
  res.json({ success: true });
});

app.post('/api/reports', async (req, res) => {
  const report = req.body;
  const id = 'report-' + Date.now();
  
  const newReportList = await db.insert(schema.reports).values({
    id,
    choreId: report.choreId,
    choreTitle: report.choreTitle,
    room: report.room,
    staffId: report.staffId,
    staffName: report.staffName,
    photoUrl: report.photoUrl,
    notes: report.notes,
    completedChecklistIds: report.completedChecklistIds,
    timeSpentMinutes: report.timeSpentMinutes,
    status: 'pending_review',
    assessment: null
  }).returning();
  
  // Update chore status
  await db.update(schema.chores).set({ status: 'submitted' }).where(eq(schema.chores.id, report.choreId));
  
  res.json({ report: newReportList[0] });
});

app.get('/api/reports', async (req, res) => {
  const allReports = await db.select().from(schema.reports).orderBy(desc(schema.reports.submittedAt));
  res.json({ reports: allReports });
});

app.post('/api/reports/:id/assess', async (req, res) => {
  const { id } = req.params;
  const assessment = req.body;
  
  const reportList = await db.select().from(schema.reports).where(eq(schema.reports.id, id));
  if (!reportList.length) return res.status(404).json({ error: 'Report not found' });
  const report = reportList[0];
  
  const newStatus = assessment.rating === 0 ? 'needs_revision' : 'approved';
  
  const updatedReportList = await db.update(schema.reports).set({
    assessment,
    status: newStatus
  }).where(eq(schema.reports.id, id)).returning();
  
  const choreList = await db.select().from(schema.chores).where(eq(schema.chores.id, report.choreId));
  if (choreList.length > 0) {
    const chore = choreList[0];
    await db.update(schema.chores).set({ status: newStatus }).where(eq(schema.chores.id, chore.id));
    
    if (newStatus === 'approved') {
      const staffList = await db.select().from(schema.users).where(eq(schema.users.id, report.staffId));
      if (staffList.length > 0) {
        const staff = staffList[0];
        const pointsEarned = chore.pointsReward + (assessment.bonusPoints || 0);
        await db.update(schema.users).set({
          points: staff.points + pointsEarned,
          tasksCompleted: staff.tasksCompleted + 1,
          streak: staff.streak + 1
        }).where(eq(schema.users.id, staff.id));
      }
    }
  }
  
  res.json({ report: updatedReportList[0] });
});

app.get('/api/leaderboard', async (req, res) => {
  const leaderboard = await db.select().from(schema.users).orderBy(desc(schema.users.points));
  res.json({ leaderboard });
});

app.get('/api/locations', async (req, res) => {
  const allLocations = await db.select().from(schema.locations).orderBy(asc(schema.locations.name));
  res.json({ locations: allLocations });
});

app.post('/api/locations', async (req, res) => {
  const loc = req.body;
  const id = 'loc-' + Date.now();
  const newList = await db.insert(schema.locations).values({
    id,
    name: loc.name,
    building: loc.building,
    description: loc.description || ''
  }).returning();
  res.json({ location: newList[0] });
});

app.delete('/api/locations/:id', async (req, res) => {
  const { id } = req.params;
  await db.delete(schema.locations).where(eq(schema.locations.id, id));
  res.json({ success: true });
});

app.get('/api/supplies', async (req, res) => {
  const supplies = await db.select().from(schema.supplies).orderBy(asc(schema.supplies.name));
  res.json({ supplies });
});

app.post('/api/supplies', async (req, res) => {
  const supply = req.body;
  const id = 'supply-' + Date.now();
  const newList = await db.insert(schema.supplies).values({
    id,
    name: supply.name,
    category: supply.category,
    unit: supply.unit,
    quantity: supply.quantity || 0,
    minThreshold: supply.minThreshold || 0,
    location: supply.location || ''
  }).returning();
  res.json({ supply: newList[0] });
});

app.put('/api/supplies/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  updates.updatedAt = new Date();
  
  const updated = await db.update(schema.supplies).set(updates).where(eq(schema.supplies.id, id)).returning();
  if (!updated.length) return res.status(404).json({ error: 'Not found' });
  res.json({ supply: updated[0] });
});

app.delete('/api/supplies/:id', async (req, res) => {
  const { id } = req.params;
  await db.delete(schema.supplies).where(eq(schema.supplies.id, id));
  res.json({ success: true });
});

app.get('/api/supply-requests', async (req, res) => {
  const reqs = await db.select().from(schema.supplyRequests).orderBy(desc(schema.supplyRequests.requestedAt));
  res.json({ requests: reqs });
});

app.post('/api/supply-requests', async (req, res) => {
  const body = req.body;
  const id = 'req-' + Date.now();
  const newList = await db.insert(schema.supplyRequests).values({
    id,
    supplyId: body.supplyId,
    supplyName: body.supplyName,
    requestedQuantity: body.requestedQuantity,
    unit: body.unit,
    staffId: body.staffId,
    staffName: body.staffName,
    roomOrZone: body.roomOrZone,
    reason: body.reason,
    priority: body.priority,
    status: 'pending'
  }).returning();
  res.json({ request: newList[0] });
});

app.post('/api/supply-requests/:id/review', async (req, res) => {
  const { id } = req.params;
  const { status, adminNote, reviewedBy } = req.body;
  
  const reqList = await db.select().from(schema.supplyRequests).where(eq(schema.supplyRequests.id, id));
  if (!reqList.length) return res.status(404).json({ error: 'Request not found' });
  const request = reqList[0];
  
  const updatedList = await db.update(schema.supplyRequests).set({
    status,
    adminNote: adminNote || request.adminNote,
    reviewedBy: reviewedBy || request.reviewedBy,
    reviewedAt: new Date()
  }).where(eq(schema.supplyRequests.id, id)).returning();
  const updatedReq = updatedList[0];
  
  let updatedSupply = null;
  if (status === 'approved') {
    const supplyList = await db.select().from(schema.supplies).where(eq(schema.supplies.id, request.supplyId));
    if (supplyList.length > 0) {
      const supply = supplyList[0];
      const newQty = Math.max(0, supply.quantity - request.requestedQuantity);
      const sList = await db.update(schema.supplies).set({ quantity: newQty, updatedAt: new Date() }).where(eq(schema.supplies.id, supply.id)).returning();
      updatedSupply = sList[0];
    }
  }
  
  const allReqs = await db.select().from(schema.supplyRequests).orderBy(desc(schema.supplyRequests.requestedAt));
  const allSupplies = await db.select().from(schema.supplies).orderBy(asc(schema.supplies.name));
  
  res.json({
    request: updatedReq,
    supply: updatedSupply,
    requests: allReqs,
    supplies: allSupplies
  });
});

app.post('/api/seed/reset', (req, res) => {
  res.json({ message: 'Seed reset disabled for live database.' });
});

// ==================== VITE & SERVER START ====================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(\`Server running on http://localhost:\${PORT}\`);
  });
}
startServer();
`;

fs.writeFileSync('server.ts', code, 'utf-8');
console.log('server.ts successfully rewritten!');
