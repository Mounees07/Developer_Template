/**
 * Sample Module Controller
 * 
 * Demonstrates best practices for database access, connection pool handling,
 * parameter validation, response format, and error propagation.
 */

const { pool } = require('./config/db');

// @desc    Get all items
// @route   GET /api/sample
// @access  Authenticated (Example)
const getSamples = async (req, res, next) => {
  let connection;
  try {
    // 1. Get a connection from the pool
    connection = await pool.getConnection();

    // 2. Execute SQL query
    const [rows] = await connection.query(`
      SELECT s.*, md.dept_name 
      FROM sample_table s
      LEFT JOIN master_departments md ON s.dept_id = md.id
      ORDER BY s.created_at DESC
    `);

    // 3. Send standardized success response
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    // 4. Pass errors to Express error handler middleware
    next(error);
  } finally {
    // 5. Always release connection back to the pool in the finally block
    if (connection) connection.release();
  }
};

// @desc    Get single item by ID
// @route   GET /api/sample/:id
// @access  Authenticated (Example)
const getSampleById = async (req, res, next) => {
  const { id } = req.params;
  let connection;
  
  try {
    connection = await pool.getConnection();

    const [rows] = await connection.query(
      'SELECT * FROM sample_table WHERE id = ?', 
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Sample record with ID ${id} not found.`
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

// @desc    Create new item
// @route   POST /api/sample
// @access  Authenticated (Example)
const createSample = async (req, res, next) => {
  const { title, description, dept_id, status } = req.body;
  let connection;

  // 1. Validation
  if (!title || !dept_id) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both title and dept_id.'
    });
  }

  try {
    connection = await pool.getConnection();

    // 2. Start a transaction if multiple insertion/updates are needed
    await connection.beginTransaction();

    const [result] = await connection.query(
      'INSERT INTO sample_table (title, description, dept_id, status) VALUES (?, ?, ?, ?)',
      [title, description || null, dept_id, status || '1']
    );

    // Commit transaction
    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Sample item created successfully',
      data: {
        id: result.insertId,
        title,
        description,
        dept_id,
        status: status || '1'
      }
    });
  } catch (error) {
    // Rollback transactions if an error occurs
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

// @desc    Update an item
// @route   PUT /api/sample/:id
// @access  Authenticated (Example)
const updateSample = async (req, res, next) => {
  const { id } = req.params;
  const { title, description, dept_id, status } = req.body;
  let connection;

  try {
    connection = await pool.getConnection();

    // Check if record exists
    const [existing] = await connection.query('SELECT id FROM sample_table WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Sample record with ID ${id} not found.`
      });
    }

    await connection.query(
      `UPDATE sample_table 
       SET title = ?, description = ?, dept_id = ?, status = ?
       WHERE id = ?`,
      [title, description, dept_id, status, id]
    );

    res.json({
      success: true,
      message: 'Sample item updated successfully',
      data: { id, title, description, dept_id, status }
    });
  } catch (error) {
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

// @desc    Delete an item
// @route   DELETE /api/sample/:id
// @access  Authenticated (Example)
const deleteSample = async (req, res, next) => {
  const { id } = req.params;
  let connection;

  try {
    connection = await pool.getConnection();

    const [existing] = await connection.query('SELECT id FROM sample_table WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Sample record with ID ${id} not found.`
      });
    }

    await connection.query('DELETE FROM sample_table WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Sample item deleted successfully'
    });
  } catch (error) {
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  getSamples,
  getSampleById,
  createSample,
  updateSample,
  deleteSample
};
