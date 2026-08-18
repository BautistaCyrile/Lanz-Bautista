import { db } from './src/db/index.ts';
import { users, locations, chores, reports, supplies, supplyRequests } from './src/db/schema.ts';
import fs from 'fs';
import path from 'path';

async function seed() {
  console.log('Seeding database from database.json...');
  const dataPath = path.join(process.cwd(), 'database.json');
  if (!fs.existsSync(dataPath)) {
    console.log('database.json not found, skipping seed.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

  try {
    if (data.users && data.users.length > 0) {
      for (const u of data.users) {
        // Only insert if not exists
        await db.insert(users).values({
          id: u.id,
          username: u.username,
          name: u.name,
          role: u.role,
          avatarColor: u.avatarColor || 'bg-gray-500',
          points: u.points || 0,
          tasksCompleted: u.tasksCompleted || 0,
          streak: u.streak || 0,
          createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    if (data.locations && data.locations.length > 0) {
      for (const loc of data.locations) {
        await db.insert(locations).values({
          id: loc.id,
          name: loc.name,
          building: loc.building,
          description: loc.description || '',
          createdAt: loc.createdAt ? new Date(loc.createdAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    if (data.chores && data.chores.length > 0) {
      for (const c of data.chores) {
        await db.insert(chores).values({
          id: c.id,
          title: c.title,
          description: c.description || '',
          room: c.room,
          assignedTo: c.assignedTo || 'unassigned',
          assignedToName: c.assignedToName || 'Unassigned',
          dueDate: c.dueDate,
          frequency: c.frequency || 'daily',
          priority: c.priority || 'medium',
          pointsReward: c.pointsReward || 0,
          estimatedMinutes: c.estimatedMinutes || 0,
          status: c.status || 'pending',
          checklist: c.checklist || [],
          createdAt: c.createdAt ? new Date(c.createdAt) : new Date(),
          createdBy: c.createdBy || 'admin',
        }).onConflictDoNothing();
      }
    }

    if (data.reports && data.reports.length > 0) {
      for (const r of data.reports) {
        await db.insert(reports).values({
          id: r.id,
          choreId: r.choreId,
          choreTitle: r.choreTitle || '',
          room: r.room || '',
          staffId: r.staffId,
          staffName: r.staffName || '',
          photoUrl: r.photoUrl || '',
          notes: r.notes || '',
          completedChecklistIds: r.completedChecklistIds || [],
          timeSpentMinutes: r.timeSpentMinutes || 0,
          submittedAt: r.submittedAt ? new Date(r.submittedAt) : new Date(),
          status: r.status || 'pending_review',
          assessment: r.assessment || null,
        }).onConflictDoNothing();
      }
    }

    if (data.supplies && data.supplies.length > 0) {
      for (const s of data.supplies) {
        await db.insert(supplies).values({
          id: s.id,
          name: s.name,
          category: s.category || '',
          unit: s.unit || '',
          quantity: s.quantity || 0,
          minThreshold: s.minThreshold || 0,
          location: s.location || '',
          updatedAt: s.updatedAt ? new Date(s.updatedAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    if (data.supplyRequests && data.supplyRequests.length > 0) {
      for (const r of data.supplyRequests) {
        await db.insert(supplyRequests).values({
          id: r.id,
          supplyId: r.supplyId,
          supplyName: r.supplyName || '',
          requestedQuantity: r.requestedQuantity || 0,
          unit: r.unit || '',
          staffId: r.staffId,
          staffName: r.staffName || '',
          roomOrZone: r.roomOrZone || '',
          reason: r.reason || '',
          priority: r.priority || 'medium',
          status: r.status || 'pending',
          requestedAt: r.requestedAt ? new Date(r.requestedAt) : new Date(),
          reviewedBy: r.reviewedBy || null,
          reviewedAt: r.reviewedAt ? new Date(r.reviewedAt) : null,
          adminNote: r.adminNote || null,
        }).onConflictDoNothing();
      }
    }

    console.log('Seeding completed.');
  } catch (err) {
    console.error('Error seeding data:', err);
  }
}

seed().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
