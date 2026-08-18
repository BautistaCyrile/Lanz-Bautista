import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { eq, ne, desc, asc, and, sql } from 'drizzle-orm';
import * as schema from './src/db/schema.ts';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Helper to wrap async routes and route errors to Express error middleware
const asyncHandler = (fn: (req: express.Request, res: express.Response, next: express.NextFunction) => Promise<any>) => 
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// Explicit user fields to avoid querying 'password' column if it doesn't exist in DB schema
const userSelectFields = {
  id: schema.users.id,
  uid: schema.users.uid,
  username: schema.users.username,
  name: schema.users.name,
  role: schema.users.role,
  avatarColor: schema.users.avatarColor,
  points: schema.users.points,
  tasksCompleted: schema.users.tasksCompleted,
  streak: schema.users.streak,
  createdAt: schema.users.createdAt,
};

// Auto-initialize DB schema and default admin user if running on fresh DB like Neon
let dbInitialized = false;

async function ensureDbInitialized() {
  if (dbInitialized) return;
  dbInitialized = true;
  try {
    // 1. Create Tables
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        uid TEXT UNIQUE,
        username TEXT NOT NULL UNIQUE,
        password TEXT DEFAULT '1234',
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        avatar_color TEXT NOT NULL DEFAULT 'bg-blue-600',
        points INTEGER NOT NULL DEFAULT 0,
        tasks_completed INTEGER NOT NULL DEFAULT 0,
        streak INTEGER NOT NULL DEFAULT 0,
        rating INTEGER DEFAULT 5,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `).catch(() => {});

    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS password TEXT DEFAULT '1234';`).catch(() => {});
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS rating INTEGER DEFAULT 5;`).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS locations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        building TEXT NOT NULL,
        description TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS chores (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        room TEXT NOT NULL,
        location TEXT,
        area_type TEXT DEFAULT 'classroom',
        points INTEGER DEFAULT 100,
        points_reward INTEGER DEFAULT 100,
        status TEXT NOT NULL DEFAULT 'pending',
        assigned_to TEXT NOT NULL DEFAULT '',
        assigned_to_name TEXT NOT NULL DEFAULT '',
        supervisor_id TEXT,
        priority TEXT DEFAULT 'medium',
        difficulty TEXT DEFAULT 'medium',
        estimated_minutes INTEGER DEFAULT 30,
        due_date TEXT NOT NULL DEFAULT '',
        frequency TEXT NOT NULL DEFAULT 'daily',
        checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
        verification_photo TEXT,
        notes TEXT,
        created_by TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS routine_tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        location TEXT NOT NULL,
        frequency TEXT NOT NULL,
        assigned_to TEXT,
        points INTEGER NOT NULL,
        is_completed_today BOOLEAN DEFAULT FALSE,
        last_completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        chore_id TEXT NOT NULL,
        chore_title TEXT NOT NULL,
        room TEXT NOT NULL,
        staff_id TEXT NOT NULL,
        staff_name TEXT NOT NULL,
        photo_url TEXT NOT NULL,
        notes TEXT NOT NULL,
        completed_checklist_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
        time_spent_minutes INTEGER NOT NULL,
        submitted_at TIMESTAMP NOT NULL DEFAULT NOW(),
        status TEXT NOT NULL,
        assessment JSONB
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS supplies (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        unit TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        min_threshold INTEGER NOT NULL DEFAULT 0,
        location TEXT,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS supply_requests (
        id TEXT PRIMARY KEY,
        supply_id TEXT NOT NULL,
        supply_name TEXT NOT NULL,
        requested_quantity INTEGER NOT NULL,
        unit TEXT NOT NULL,
        staff_id TEXT NOT NULL,
        staff_name TEXT NOT NULL,
        room_or_zone TEXT NOT NULL,
        reason TEXT NOT NULL,
        priority TEXT NOT NULL,
        status TEXT NOT NULL,
        requested_at TIMESTAMP NOT NULL DEFAULT NOW(),
        reviewed_by TEXT,
        reviewed_at TIMESTAMP,
        admin_note TEXT
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS assessment_submissions (
        id TEXT PRIMARY KEY,
        staff_id TEXT NOT NULL,
        staff_name TEXT NOT NULL,
        area TEXT NOT NULL,
        ratings JSONB,
        notes TEXT,
        photos TEXT,
        overall_rating INTEGER,
        submittedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'pending',
        reviewed_by TEXT,
        reviewed_at TIMESTAMP
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        user_id TEXT,
        user_name TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        points_earned INTEGER DEFAULT 0
      );
    `).catch(() => {});

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS system_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `).catch(() => {});

    // 2. Insert Default Users & Sample Seed Data
    await db.execute(sql`
      INSERT INTO users (id, username, password, name, role, points, rating, avatar_color) VALUES
      ('usr-admin', 'admin', '1234', 'System Administrator', 'admin', 500, 5, 'bg-[#6B0D28]'),
      ('usr-staff-marcus', 'marcus', 'password123', 'Marcus Vance', 'staff', 580, 5, 'bg-amber-500'),
      ('usr-staff-sarah', 'sarah', 'password123', 'Sarah Connor', 'staff', 420, 5, 'bg-rose-700'),
      ('usr-staff-elena', 'elena', 'password123', 'Elena Reyes', 'staff', 390, 5, 'bg-purple-600'),
      ('usr-staff-1', 'maria.santos', 'password123', 'Maria Santos', 'staff', 240, 5, 'bg-amber-500'),
      ('usr-staff-2', 'juan.cruz', 'password123', 'Juan Cruz', 'staff', 180, 4, 'bg-emerald-500')
      ON CONFLICT (id) DO NOTHING;
    `).catch(() => {});

    await db.execute(sql`
      INSERT INTO chores (id, title, description, room, location, area_type, points, points_reward, status, assigned_to, assigned_to_name, priority, difficulty, estimated_minutes, notes, created_by, due_date, frequency) VALUES
      ('chore-101', 'Deep Clean Science Lab Workbenches', 'Sanitize all laboratory counters and wash glass surfaces.', 'Science Lab 2', 'Building B - Science Lab 2', 'laboratory', 150, 150, 'in_progress', 'usr-staff-1', 'Maria Santos', 'high', 'hard', 45, 'Sanitize all laboratory counters and wash glass surfaces.', 'admin', 'Today', 'daily'),
      ('chore-102', 'Sanitize Main Library Study Tables', 'Wipe tables with disinfectant and re-align chairs.', 'Main Library', 'Main Library - Floor 1', 'library', 100, 100, 'pending', 'usr-staff-2', 'Juan Cruz', 'medium', 'medium', 30, 'Wipe tables with disinfectant and re-align chairs.', 'admin', 'Today', 'daily'),
      ('chore-103', 'Gymnasium Floor Mopping & Buffing', 'Requires floor buffer machine.', 'Sports Complex', 'Sports Complex', 'gym', 200, 200, 'pending', 'usr-staff-elena', 'Elena Reyes', 'high', 'hard', 60, 'Requires floor buffer machine.', 'admin', 'Tomorrow', 'weekly'),
      ('chore-104', 'Restroom Deep Sanitation', 'Restocked soap and paper towels.', 'Restroom 1F', 'Building A - Restroom 1F', 'restroom', 120, 120, 'completed', 'usr-staff-1', 'Maria Santos', 'high', 'medium', 35, 'Restocked soap and paper towels.', 'admin', 'Today', 'daily')
      ON CONFLICT (id) DO NOTHING;
    `).catch(() => {});

    await db.execute(sql`
      INSERT INTO routine_tasks (id, title, location, frequency, assigned_to, points, is_completed_today) VALUES
      ('rt-1', 'Daily Trash Collection & Disposal', 'All Buildings', 'daily', 'Juan Cruz', 50, false),
      ('rt-2', 'Chalkboard and Whiteboard Wipings', 'Classroom Block 101-110', 'daily', 'Maria Santos', 40, true),
      ('rt-3', 'Weekly Window Glass Cleaning', 'Administrative Office', 'weekly', 'Elena Reyes', 80, false)
      ON CONFLICT (id) DO NOTHING;
    `).catch(() => {});

    await db.execute(sql`
      INSERT INTO supplies (id, name, category, quantity, unit, min_threshold, location) VALUES
      ('sup-1', 'Multi-Surface Disinfectant Spray', 'Chemicals', 24, 'bottles', 10, 'Supply Closet A'),
      ('sup-2', 'Microfiber Cloth Packs (10pcs)', 'Equipment', 15, 'packs', 5, 'Supply Closet A'),
      ('sup-3', 'Heavy Duty Rubber Gloves', 'PPE', 8, 'pairs', 10, 'Supply Closet B'),
      ('sup-4', 'Floor Cleaner Concentrate 5L', 'Chemicals', 12, 'gallons', 4, 'Main Warehouse')
      ON CONFLICT (id) DO NOTHING;
    `).catch(() => {});

    await db.execute(sql`
      INSERT INTO activity_logs (id, type, title, description, user_id, user_name, points_earned) VALUES
      ('log-1', 'chore_completion', 'Restroom Deep Sanitation Completed', 'Maria Santos completed restroom sanitation at Building A', 'usr-staff-1', 'Maria Santos', 120),
      ('log-2', 'level_up', 'Staff Milestone Reached', 'Elena Reyes reached 300 Clean Points!', 'usr-staff-elena', 'Elena Reyes', 0)
      ON CONFLICT (id) DO NOTHING;
    `).catch(() => {});

  } catch (err: any) {
    // Ignore initialization errors
  }
}

// Middleware to ensure database schema and default admin exist
app.use('/api', async (req, res, next) => {
  if (!dbInitialized) {
    await ensureDbInitialized();
  }
  next();
});

// ==================== API ROUTES ====================

app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username) return res.status(400).json({ error: 'Username required' });
  
  let user: any = null;
  try {
    const userList = await db.select().from(schema.users).where(eq(schema.users.username, username.toLowerCase()));
    user = userList[0];
  } catch (err) {
    const userList = await db.select(userSelectFields).from(schema.users).where(eq(schema.users.username, username.toLowerCase()));
    user = userList[0];
  }

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials. User does not exist.' });
  }

  if (user.password && password && user.password !== password) {
    return res.status(401).json({ error: 'Invalid password.' });
  }

  res.json({ user });
}));

app.post('/api/auth/register', asyncHandler(async (req, res) => {
  const { username, password, name, role, avatarColor, uid } = req.body;
  if (!username || !name || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const id = 'user-' + Date.now();
  
  try {
    let newUserList;
    try {
      newUserList = await db.insert(schema.users).values({
        id,
        uid: uid || null,
        username: username.toLowerCase(),
        password: password || '1234',
        name,
        role,
        avatarColor: avatarColor || 'bg-blue-600',
        points: 0,
        tasksCompleted: 0,
        streak: 0,
      }).returning();
    } catch (e: any) {
      newUserList = await db.insert(schema.users).values({
        id,
        uid: uid || null,
        username: username.toLowerCase(),
        name,
        role,
        avatarColor: avatarColor || 'bg-blue-600',
        points: 0,
        tasksCompleted: 0,
        streak: 0,
      }).returning({
        id: schema.users.id,
        username: schema.users.username,
        name: schema.users.name,
        role: schema.users.role,
        avatarColor: schema.users.avatarColor,
        points: schema.users.points,
        tasksCompleted: schema.users.tasksCompleted,
        streak: schema.users.streak,
        createdAt: schema.users.createdAt,
      });
    }
    
    res.json({ user: newUserList[0] });
  } catch (err: any) {
    res.status(400).json({ error: 'Username may already exist.' });
  }
}));

app.get('/api/staff', asyncHandler(async (req, res) => {
  try {
    const staff = await db.select(userSelectFields).from(schema.users).where(eq(schema.users.role, 'staff'));
    res.json({ staff });
  } catch (err: any) {
    console.error('Error fetching staff:', err.message);
    res.json({ staff: [] });
  }
}));

app.get('/api/chores', asyncHandler(async (req, res) => {
  const allChores = await db.select().from(schema.chores).orderBy(desc(schema.chores.createdAt));
  res.json({ chores: allChores });
}));

app.post('/api/chores', asyncHandler(async (req, res) => {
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
}));

app.put('/api/chores/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const updated = await db.update(schema.chores).set(updates).where(eq(schema.chores.id, id)).returning();
  if (!updated.length) return res.status(404).json({ error: 'Not found' });
  
  res.json({ chore: updated[0] });
}));

app.delete('/api/chores/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  await db.delete(schema.chores).where(eq(schema.chores.id, id));
  res.json({ success: true });
}));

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
  try {
    const leaderboard = await db.select(userSelectFields).from(schema.users).where(ne(schema.users.role, 'admin')).orderBy(desc(schema.users.points));
    res.json({ leaderboard });
  } catch (err: any) {
    console.error('Error fetching leaderboard:', err);
    res.json({ leaderboard: [] });
  }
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


// ==================== DB ADMIN ROUTES ====================

app.post('/api/admin-db/init-schema', async (req, res) => {
  try {
    dbInitialized = false;
    await ensureDbInitialized();
    const result = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    res.json({ success: true, message: 'Database schema and seed data initialized successfully!', tables: result.rows.map(r => r.table_name) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin-db/tables', async (req, res) => {
  try {
    const result = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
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



app.delete('/api/admin-db/tables/:tableName/rows/:id', async (req, res) => {
  const { tableName, id } = req.params;
  try {
    if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
      return res.status(400).json({ error: 'Invalid table name' });
    }
    const escapedId = id.replace(/'/g, "''");
    await db.execute(sql.raw(`DELETE FROM "${tableName}" WHERE id = '${escapedId}'`));
    res.json({ success: true });
  } catch (err: any) {
    console.error('Delete DB row error:', err);
    res.status(500).json({ error: err.message || 'Failed to delete row' });
  }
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Global error handling middleware to ensure JSON is always returned
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('API Error:', err);
  res.status(500).json({ 
    error: err.message || 'Database error or server error occurred. Please check database connection.' 
  });
});

if (process.env.VERCEL !== '1' && process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
