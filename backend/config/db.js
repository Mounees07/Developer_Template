const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// Load environment variables
require('dotenv').config();

const FALLBACK_FILE = path.join(__dirname, '..', 'db_fallback.json');

// Helper to load fallback JSON data
function loadFallbackData() {
  if (!fs.existsSync(FALLBACK_FILE)) {
    const initialData = {
      master_departments: [
        { id: 1, dept_name: 'Computer Science and Engineering', dept_code: 'CSE', status: '1', created_at: new Date().toISOString() },
        { id: 2, dept_name: 'Information Technology', dept_code: 'IT', status: '1', created_at: new Date().toISOString() },
        { id: 3, dept_name: 'Electronics and Communication Engineering', dept_code: 'ECE', status: '1', created_at: new Date().toISOString() },
        { id: 4, dept_name: 'Electrical and Electronics Engineering', dept_code: 'EEE', status: '1', created_at: new Date().toISOString() },
        { id: 5, dept_name: 'Mechanical Engineering', dept_code: 'MECH', status: '1', created_at: new Date().toISOString() },
        { id: 6, dept_name: 'Civil Engineering', dept_code: 'CIVIL', status: '1', created_at: new Date().toISOString() }
      ],
      sample_table: [
        { id: 1, title: 'Sample Course Management', description: 'Template description for course management.', dept_id: 1, status: '1', created_at: new Date().toISOString() },
        { id: 2, title: 'Exam Scheduling Hook', description: 'Linkage between daily calendar and exams.', dept_id: 2, status: '1', created_at: new Date().toISOString() }
      ]
    };
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  try {
    return JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf8'));
  } catch (e) {
    console.error('Error reading fallback JSON database. Re-initializing...', e);
    return { master_departments: [], sample_table: [] };
  }
}

// Helper to save fallback JSON data
function saveFallbackData(data) {
  try {
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error writing to fallback JSON database:', e);
  }
}

// Mock connection class
class MockConnection {
  constructor() {
    this.inTransaction = false;
    this.data = loadFallbackData();
  }

  async beginTransaction() {
    this.inTransaction = true;
    // Load fresh copy
    this.data = loadFallbackData();
  }

  async commit() {
    if (this.inTransaction) {
      saveFallbackData(this.data);
      this.inTransaction = false;
    }
  }

  async rollback() {
    this.inTransaction = false;
    // Reload original data
    this.data = loadFallbackData();
  }

  release() {
    // No-op for mock
  }

  async query(sqlStr, params = []) {
    const cleanedSql = sqlStr.replace(/\s+/g, ' ').trim();
    
    // 1. SELECT s.*, md.dept_name FROM sample_table s LEFT JOIN master_departments md ON s.dept_id = md.id
    if (cleanedSql.includes('SELECT s.*, md.dept_name FROM sample_table')) {
      const rows = this.data.sample_table.map(item => {
        const dept = this.data.master_departments.find(d => d.id === Number(item.dept_id));
        return {
          ...item,
          dept_name: dept ? dept.dept_name : 'Unknown Department'
        };
      });
      // Sort desc
      rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return [rows];
    }

    // 2. SELECT * FROM sample_table WHERE id = ?
    if (cleanedSql.includes('SELECT * FROM sample_table WHERE id =')) {
      const id = Number(params[0]);
      const row = this.data.sample_table.find(item => item.id === id);
      return [row ? [row] : []];
    }

    // 3. SELECT id FROM sample_table WHERE id = ?
    if (cleanedSql.includes('SELECT id FROM sample_table WHERE id =')) {
      const id = Number(params[0]);
      const row = this.data.sample_table.find(item => item.id === id);
      return [row ? [{ id: row.id }] : []];
    }

    // 4. SELECT * FROM master_departments
    if (cleanedSql.includes('SELECT * FROM master_departments')) {
      return [this.data.master_departments];
    }

    // 5. INSERT INTO sample_table (title, description, dept_id, status)
    if (cleanedSql.includes('INSERT INTO sample_table')) {
      const [title, description, dept_id, status] = params;
      const nextId = this.data.sample_table.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      const newItem = {
        id: nextId,
        title,
        description: description || null,
        dept_id: Number(dept_id),
        status: status || '1',
        created_at: new Date().toISOString()
      };
      this.data.sample_table.push(newItem);
      if (!this.inTransaction) {
        saveFallbackData(this.data);
      }
      return [{ insertId: nextId }];
    }

    // 6. UPDATE sample_table SET title = ?, description = ?, dept_id = ?, status = ? WHERE id = ?
    if (cleanedSql.includes('UPDATE sample_table')) {
      const [title, description, dept_id, status, id] = params;
      const targetId = Number(id);
      const index = this.data.sample_table.findIndex(item => item.id === targetId);
      if (index !== -1) {
        this.data.sample_table[index] = {
          ...this.data.sample_table[index],
          title,
          description: description || null,
          dept_id: Number(dept_id),
          status: status || '1'
        };
        if (!this.inTransaction) {
          saveFallbackData(this.data);
        }
      }
      return [{}];
    }

    // 7. DELETE FROM sample_table WHERE id = ?
    if (cleanedSql.includes('DELETE FROM sample_table WHERE id =')) {
      const id = Number(params[0]);
      this.data.sample_table = this.data.sample_table.filter(item => item.id !== id);
      if (!this.inTransaction) {
        saveFallbackData(this.data);
      }
      return [{}];
    }

    throw new Error(`Mock DB: Unhandled SQL Query: ${sqlStr}`);
  }
}

// Mock pool class
class MockPool {
  async getConnection() {
    return new MockConnection();
  }

  async query(sqlStr, params = []) {
    const connection = await this.getConnection();
    const result = await connection.query(sqlStr, params);
    connection.release();
    return result;
  }
}

let pool;

// Try to initialize real MySQL pool if config is provided
if (process.env.DB_HOST) {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'academic_erp',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    console.log('MySQL pool initialized successfully.');
  } catch (err) {
    console.warn('Could not initialize MySQL pool. Falling back to JSON Database.', err.message);
    pool = new MockPool();
  }
} else {
  console.log('No DB_HOST env var specified. Using local JSON Database fallback.');
  pool = new MockPool();
}

module.exports = { pool };
