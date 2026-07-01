import express from 'express';
import { query } from '../config/database.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Create receipt
router.post('/', protect, async (req, res, next) => {
  try {
    const { businessId, invoiceId, customerId, amountPaid, paymentMethod, referenceNumber, notes } = req.body;

    const businessCheck = await query(
      'SELECT id FROM businesses WHERE id = $1 AND user_id = $2',
      [businessId, req.user.id]
    );

    if (businessCheck.rows.length === 0) {
      return next(new AppError('Business not found', 404));
    }

    // Get receipt prefix from business settings
    const settingsResult = await query(
      'SELECT receipt_prefix FROM business_settings WHERE business_id = $1',
      [businessId]
    );

    const settings = settingsResult.rows[0];
    const receiptNumber = `${settings?.receipt_prefix || 'REC'}-${Date.now()}`;
    const receiptId = uuidv4();

    // Create receipt
    const result = await query(
      `INSERT INTO receipts 
       (id, business_id, invoice_id, customer_id, receipt_number, amount_paid, payment_method, reference_number, notes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [receiptId, businessId, invoiceId, customerId, receiptNumber, amountPaid, paymentMethod, referenceNumber, notes]
    );

    // Update invoice payment status if invoice exists
    if (invoiceId) {
      await query(
        `UPDATE invoices 
         SET payment_status = CASE 
           WHEN paid_amount + $1 >= total_amount THEN 'paid'
           WHEN paid_amount + $1 > 0 THEN 'partial'
           ELSE 'unpaid'
         END,
         paid_amount = paid_amount + $1,
         status = CASE 
           WHEN paid_amount + $1 >= total_amount THEN 'paid'
           ELSE status
         END
         WHERE id = $2`,
        [amountPaid, invoiceId]
      );
    }

    res.status(201).json({
      success: true,
      receipt: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Get receipts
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
      `SELECT r.*, c.name as customer_name
       FROM receipts r
       LEFT JOIN customers c ON r.customer_id = c.id
       WHERE r.business_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.businessId]
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      receipts: result.rows
    });
  } catch (error) {
    next(error);
  }
});

// Get single receipt
router.get('/:id', protect, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT r.*, c.name as customer_name, i.invoice_number
       FROM receipts r
       LEFT JOIN customers c ON r.customer_id = c.id
       LEFT JOIN invoices i ON r.invoice_id = i.id
       WHERE r.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Receipt not found', 404));
    }

    res.status(200).json({
      success: true,
      receipt: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

export default router;
