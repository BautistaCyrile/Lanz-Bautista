import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean, jsonb, primaryKey } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  uid: text('uid').unique(), // Firebase Auth UID
  username: text('username').notNull().unique(),
  password: text('password'),
  name: text('name').notNull(),
  role: text('role').notNull(), // 'admin' | 'staff'
  avatarColor: text('avatar_color').notNull(),
  points: integer('points').default(0).notNull(),
  tasksCompleted: integer('tasks_completed').default(0).notNull(),
  streak: integer('streak').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const locations = pgTable('locations', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  building: text('building').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const chores = pgTable('chores', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  room: text('room').notNull(),
  assignedTo: text('assigned_to').notNull(),
  assignedToName: text('assigned_to_name').notNull(),
  dueDate: text('due_date').notNull(),
  frequency: text('frequency').notNull(),
  priority: text('priority').notNull(),
  pointsReward: integer('points_reward').notNull(),
  estimatedMinutes: integer('estimated_minutes').notNull(),
  status: text('status').notNull(),
  checklist: jsonb('checklist').notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  createdBy: text('created_by').notNull(),
});

export const reports = pgTable('reports', {
  id: text('id').primaryKey(),
  choreId: text('chore_id').notNull(),
  choreTitle: text('chore_title').notNull(),
  room: text('room').notNull(),
  staffId: text('staff_id').notNull(),
  staffName: text('staff_name').notNull(),
  photoUrl: text('photo_url').notNull(),
  notes: text('notes').notNull(),
  completedChecklistIds: jsonb('completed_checklist_ids').notNull().default([]),
  timeSpentMinutes: integer('time_spent_minutes').notNull(),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  status: text('status').notNull(),
  assessment: jsonb('assessment'),
});

export const supplies = pgTable('supplies', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  unit: text('unit').notNull(),
  quantity: integer('quantity').notNull().default(0),
  minThreshold: integer('min_threshold').notNull().default(0),
  location: text('location'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const supplyRequests = pgTable('supply_requests', {
  id: text('id').primaryKey(),
  supplyId: text('supply_id').notNull(),
  supplyName: text('supply_name').notNull(),
  requestedQuantity: integer('requested_quantity').notNull(),
  unit: text('unit').notNull(),
  staffId: text('staff_id').notNull(),
  staffName: text('staff_name').notNull(),
  roomOrZone: text('room_or_zone').notNull(),
  reason: text('reason').notNull(),
  priority: text('priority').notNull(),
  status: text('status').notNull(),
  requestedAt: timestamp('requested_at').defaultNow().notNull(),
  reviewedBy: text('reviewed_by'),
  reviewedAt: timestamp('reviewed_at'),
  adminNote: text('admin_note'),
});
