import express from 'express';
import { query } from '../config/database.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Create warranty
router.post('/', protect, async (req, res, next) => {
  try {
    const { businessId, invoiceId, customerId, productName, warrantyPeriodDays, issueDate, terms } = req.body;

    const businessCheck = await query(
      'SELECT id FROM businesses WHERE id = $1 AND user_id = $2',
      [businessId, req.user.id]
    );

    if (businessCheck.rows.length === 0) {
      return next(new AppError('Business not found', 404));
    }

    const warrantyId = uuidv4();
    const expiryDate = new Date(issueDate);
    expiryDate.setDate(expiryDate.getDate() + warrantyPeriodDays);

    const result = await query(
      `INSERT INTO warranties 
       (id, business_id, invoice_id, customer_id, product_name, warranty_period_days, issue_date, expiry_date, terms) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [warrantyId, businessId, invoiceId, customerId, productName, warrantyPeriodDays, issueDate, expiryDate.toISOString().split('T')[0], terms]
    );

    res.status(201).json({
      success: true,
      warranty: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Get warranties
router.get('/business/:businessId', protect, async (req, res, next) => {
  try {
    const businessCheck = await query(
      'SELECT id FROM businesses WHERE id = $1 AND user_id = $2',
      [req.params.businessId, req.user.id]
    );

    if (businessCheck.rows.length === 0) {
      return next(new AppError('Business not found', 404));
    }

    const result = await query(
      `SELECT w.*, c.name as customer_name
       FROM warranties w
       LEFT JOIN customers c ON w.customer_id = c.id
       WHERE w.business_id = $1 AND w.is_active = true
       ORDER BY w.created_at DESC`,
      [req.params.businessId]
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      warranties: result.rows
    });
  } catch (error) {
    next(error);
  }
});

// Get single warranty
router.get('/:id', protect, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT w.*, c.name as customer_name
       FROM warranties w
       LEFT JOIN customers c ON w.customer_id = c.id
       WHERE w.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Warranty not found', 404));
    }

    res.status(200).json({
      success: true,
      warranty: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Deactivate warranty
router.put('/:id/deactivate', protect, async (req, res, next) => {
  try {
    const result = await query(
      `UPDATE warranties 
       SET is_active = false,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Warranty not found', 404));
    }

    res.status(200).json({
      success: true,
      warranty: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

export default router;
