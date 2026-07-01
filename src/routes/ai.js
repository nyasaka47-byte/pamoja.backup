import express from 'express';
import { query } from '../config/database.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

// Simple AI responses - can be enhanced with OpenAI or other AI services
const generateAIResponse = async (message, businessId, conversationHistory) => {
  const lowerMessage = message.toLowerCase();

  // Revenue insights
  if (lowerMessage.includes('revenue') || lowerMessage.includes('sales') || lowerMessage.includes('income')) {
    try {
      const result = await query(
        `SELECT COALESCE(SUM(total_amount), 0) as total_revenue
         FROM invoices 
         WHERE business_id = $1 AND status = 'paid' AND DATE(created_at) >= CURRENT_DATE - INTERVAL '30 days'`,
        [businessId]
      );
      const revenue = result.rows[0].total_revenue;
      return `Your revenue in the last 30 days is TZS ${revenue.toLocaleString()}. This is based on paid invoices. Would you like to know more details?`;
    } catch (error) {
      logger.error('AI revenue analysis error:', error);
    }
  }

  // Customer insights
  if (lowerMessage.includes('customer') || lowerMessage.includes('clients')) {
    try {
      const result = await query(
        `SELECT COUNT(*) as total_customers,
                SUM(CASE WHEN DATE(created_at) >= CURRENT_DATE - INTERVAL '30 days' THEN 1 ELSE 0 END) as new_customers
         FROM customers 
         WHERE business_id = $1 AND is_active = true`,
        [businessId]
      );
      const { total_customers, new_customers } = result.rows[0];
      return `You have ${total_customers} total customers, with ${new_customers} new customers in the last 30 days. Keep engaging with your customers to build loyalty!`;
    } catch (error) {
      logger.error('AI customer analysis error:', error);
    }
  }

  // Booking insights
  if (lowerMessage.includes('booking') || lowerMessage.includes('appointment') || lowerMessage.includes('reservation')) {
    try {
      const result = await query(
        `SELECT COUNT(*) as total_bookings,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
         FROM bookings 
         WHERE business_id = $1 AND booking_date >= CURRENT_DATE`,
        [businessId]
      );
      const { total_bookings, completed, pending } = result.rows[0];
      return `Today you have ${total_bookings} bookings: ${completed} completed, ${pending} pending. Make sure to follow up with pending bookings!`;
    } catch (error) {
      logger.error('AI booking analysis error:', error);
    }
  }

  // Invoice insights
  if (lowerMessage.includes('invoice') || lowerMessage.includes('outstanding') || lowerMessage.includes('unpaid')) {
    try {
      const result = await query(
        `SELECT COUNT(*) as unpaid_count,
                COALESCE(SUM(total_amount - COALESCE(paid_amount, 0)), 0) as outstanding_amount
         FROM invoices 
         WHERE business_id = $1 AND status != 'paid'`,
        [businessId]
      );
      const { unpaid_count, outstanding_amount } = result.rows[0];
      return `You have ${unpaid_count} unpaid invoices with a total outstanding amount of TZS ${outstanding_amount.toLocaleString()}. Consider following up with customers for payment.`;
    } catch (error) {
      logger.error('AI invoice analysis error:', error);
    }
  }

  // Product insights
  if (lowerMessage.includes('product') || lowerMessage.includes('inventory') || lowerMessage.includes('stock')) {
    try {
      const result = await query(
        `SELECT COUNT(*) as total_products,
                SUM(CASE WHEN quantity_in_stock < 10 THEN 1 ELSE 0 END) as low_stock
         FROM products 
         WHERE business_id = $1 AND is_active = true`,
        [businessId]
      );
      const { total_products, low_stock } = result.rows[0];
      return `You have ${total_products} active products. ${low_stock} products are running low on stock. Consider reordering soon!`;
    } catch (error) {
      logger.error('AI product analysis error:', error);
    }
  }

  // Recommendations
  if (lowerMessage.includes('recommend') || lowerMessage.includes('suggestion') || lowerMessage.includes('improve')) {
    return `Here are some recommendations to improve your business:\n\n1. **Follow up on unpaid invoices** - Set reminders for overdue payments\n2. **Build customer loyalty** - Offer discounts or loyalty programs\n3. **Optimize inventory** - Keep track of low-stock items\n4. **Schedule efficiently** - Use the booking calendar to maximize appointments\n5. **Regular backups** - Ensure your data is safe\n\nWould you like specific tips on any of these areas?`;
  }

  // Help
  if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
    return `I'm your AI Business Assistant! I can help you with:\n\n📊 **Analytics**: Ask about your revenue, customers, bookings, invoices, and products\n💡 **Recommendations**: Get tips to improve your business operations\n📈 **Insights**: Get data-driven insights about your business\n\nJust ask me questions like:\n- "How are my sales?"
- "Tell me about my customers"
- "Show my unpaid invoices"
- "Give me business recommendations"
\nWhat would you like to know?`;
  }

  // Default response
  return `I appreciate your question! To better assist you, try asking about:\n- Revenue and sales\n- Customers and growth\n- Bookings and appointments\n- Invoices and payments\n- Products and inventory\n- Business recommendations\n\nWhat specific area would you like help with?`;
};

// Chat endpoint
router.post('/chat', protect, async (req, res, next) => {
  try {
    const { businessId, message, conversationHistory } = req.body;

    if (!message || message.trim() === '') {
      return next(new AppError('Message cannot be empty', 400));
    }

    // Verify business ownership
    const businessCheck = await query(
      'SELECT id FROM businesses WHERE id = $1 AND user_id = $2',
      [businessId, req.user.id]
    );

    if (businessCheck.rows.length === 0) {
      return next(new AppError('Business not found', 404));
    }

    // Generate AI response
    const response = await generateAIResponse(message, businessId, conversationHistory || []);

    res.status(200).json({
      success: true,
      response
    });
  } catch (error) {
    next(error);
  }
});

// Get business insights
router.get('/insights/business/:businessId', protect, async (req, res, next) => {
  try {
    const businessCheck = await query(
      'SELECT id FROM businesses WHERE id = $1 AND user_id = $2',
      [req.params.businessId, req.user.id]
    );

    if (businessCheck.rows.length === 0) {
      return next(new AppError('Business not found', 404));
    }

    // Revenue
    const revenueResult = await query(
      `SELECT COALESCE(SUM(total_amount), 0) as total_revenue
       FROM invoices 
       WHERE business_id = $1 AND status = 'paid'`,
      [req.params.businessId]
    );

    // Growth rate
    const growthResult = await query(
      `SELECT 
         (SELECT COALESCE(SUM(total_amount), 0) FROM invoices WHERE business_id = $1 AND status = 'paid' AND DATE(created_at) >= CURRENT_DATE - INTERVAL '30 days') as current_month,
         (SELECT COALESCE(SUM(total_amount), 0) FROM invoices WHERE business_id = $1 AND status = 'paid' AND DATE(created_at) < CURRENT_DATE - INTERVAL '30 days' AND DATE(created_at) >= CURRENT_DATE - INTERVAL '60 days') as previous_month`,
      [req.params.businessId]
    );

    const { current_month, previous_month } = growthResult.rows[0];
    const growthRate = previous_month > 0 ? ((current_month - previous_month) / previous_month) * 100 : 0;

    // Customer metrics
    const customerResult = await query(
      `SELECT COUNT(*) as total_customers,
              AVG(total_spent) as avg_spending
       FROM customers 
       WHERE business_id = $1 AND is_active = true`,
      [req.params.businessId]
    );

    // Top performing services
    const servicesResult = await query(
      `SELECT p.name, COUNT(b.id) as booking_count, SUM(b.amount) as total_revenue
       FROM products p
       LEFT JOIN bookings b ON p.id = b.service_id
       WHERE p.business_id = $1 AND p.is_service = true
       GROUP BY p.id, p.name
       ORDER BY booking_count DESC
       LIMIT 5`,
      [req.params.businessId]
    );

    res.status(200).json({
      success: true,
      insights: {
        totalRevenue: revenueResult.rows[0].total_revenue,
        growthRate: growthRate.toFixed(2),
        currentMonth: current_month,
        previousMonth: previous_month,
        totalCustomers: customerResult.rows[0].total_customers,
        avgCustomerSpending: customerResult.rows[0].avg_spending,
        topServices: servicesResult.rows
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
