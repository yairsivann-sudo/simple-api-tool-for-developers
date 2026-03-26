import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'database.db');

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

// Initialize database tables
const initDatabase = () => {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      stripe_customer_id TEXT UNIQUE,
      subscription_status TEXT DEFAULT 'inactive',
      subscription_id TEXT,
      current_period_end INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Projects table
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      api_key TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // API calls table for usage tracking
  db.exec(`
    CREATE TABLE IF NOT EXISTS api_calls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL,
      endpoint TEXT NOT NULL,
      method TEXT NOT NULL,
      status_code INTEGER,
      response_time INTEGER,
      called_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);

  // Create indexes for better performance
  db.exec('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_users_stripe_customer ON users(stripe_customer_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_projects_api_key ON projects(api_key)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_api_calls_project ON api_calls(project_id)');
};

// Initialize database on module load
initDatabase();

// User operations
export const createUser = (email, stripeCustomerId = null) => {
  const stmt = db.prepare(`
    INSERT INTO users (email, stripe_customer_id) 
    VALUES (?, ?)
  `);
  
  try {
    const result = stmt.run(email, stripeCustomerId);
    return { id: result.lastInsertRowid, email, stripeCustomerId };
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      throw new Error('User already exists');
    }
    throw error;
  }
};

export const getUserByEmail = (email) => {
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  return stmt.get(email);
};

export const getUserByStripeCustomerId = (customerId) => {
  const stmt = db.prepare('SELECT * FROM users WHERE stripe_customer_id = ?');
  return stmt.get(customerId);
};

export const updateUserSubscription = (userId, subscriptionData) => {
  const { status, subscriptionId, currentPeriodEnd } = subscriptionData;
  
  const stmt = db.prepare(`
    UPDATE users 
    SET subscription_status = ?, subscription_id = ?, current_period_end = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  
  return stmt.run(status, subscriptionId, currentPeriodEnd, userId);
};

export const isUserSubscriptionActive = (userId) => {
  const stmt = db.prepare(`
    SELECT subscription_status, current_period_end 
    FROM users 
    WHERE id = ?
  `);
  
  const user = stmt.get(userId);
  if (!user) return false;
  
  const isActive = user.subscription_status === 'active';
  const notExpired = user.current_period_end ? 
    new Date(user.current_period_end * 1000) > new Date() : false;
  
  return isActive && notExpired;
};

// Project operations
export const createProject = (userId, name, description = '') => {
  const apiKey = generateApiKey();
  
  const stmt = db.prepare(`
    INSERT INTO projects (user_id, name, description, api_key)
    VALUES (?, ?, ?, ?)
  `);
  
  try {
    const result = stmt.run(userId, name, description, apiKey);
    return {
      id: result.lastInsertRowid,
      userId,
      name,
      description,
      apiKey
    };
  } catch (error) {
    throw error;
  }
};

export const getUserProjects = (userId) => {
  const stmt = db.prepare(`
    SELECT id, name, description, api_key, created_at, updated_at
    FROM projects 
    WHERE user_id = ?
    ORDER BY created_at DESC
  `);
  
  return stmt.all(userId);
};

export const getProjectByApiKey = (apiKey) => {
  const stmt = db.prepare(`
    SELECT p.*, u.subscription_status, u.current_period_end
    FROM projects p
    JOIN users u ON p.user_id = u.id
    WHERE p.api_key = ?
  `);
  
  return stmt.get(apiKey);
};

export const deleteProject = (projectId, userId) => {
  const stmt = db.prepare(`
    DELETE FROM projects 
    WHERE id = ? AND user_id = ?
  `);
  
  return stmt.run(projectId, userId);
};

// API call logging
export const logApiCall = (projectId, endpoint, method, statusCode, responseTime) => {
  const stmt = db.prepare(`
    INSERT INTO api_calls (project_id, endpoint, method, status_code, response_time)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  return stmt.run(projectId, endpoint, method, statusCode, responseTime);
};

export const getProjectApiCalls = (projectId, limit = 100) => {
  const stmt = db.prepare(`
    SELECT endpoint, method, status_code, response_time, called_at
    FROM api_calls
    WHERE project_id = ?
    ORDER BY called_at DESC
    LIMIT ?
  `);
  
  return stmt.all(projectId, limit);
};

export const getApiCallsCount = (projectId, since = null) => {
  let query = 'SELECT COUNT(*) as count FROM api_calls WHERE project_id = ?';
  let params = [projectId];
  
  if (since) {
    query += ' AND called_at >= ?';
    params.push(since);
  }
  
  const stmt = db.prepare(query);
  return stmt.get(...params)?.count || 0;
};

// Utility functions
const generateApiKey = () => {
  const prefix = 'dev_';
  const randomPart = Array.from({ length: 32 }, () => 
    Math.random().toString(36).charAt(2)
  ).join('');
  
  return prefix + randomPart;
};

// Database maintenance
export const cleanupOldApiCalls = (daysOld = 30) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  const stmt = db.prepare(`
    DELETE FROM api_calls 
    WHERE called_at < datetime(?, 'unixepoch')
  `);
  
  return stmt.run(Math.floor(cutoffDate.getTime() / 1000));
};

// Close database connection gracefully
export const closeDatabase = () => {
  db.close();
};

// Handle process termination
process.on('exit', () => db.close());
process.on('SIGHUP', () => process.exit(128 + 1));
process.on('SIGINT', () => process.exit(128 + 2));
process.on('SIGTERM', () => process.exit(128 + 15));

export default db;