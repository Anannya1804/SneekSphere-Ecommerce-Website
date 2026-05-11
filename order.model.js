import { query, getClient } from '../config/db.js';

export const createOrder = async (userId, address, items) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    let totalAmount = 0;

    // Validate items and calculate total server-side
    const resolvedItems = [];
    for (const item of items) {
      const productRes = await client.query(
        'SELECT price FROM products WHERE id = $1',
        [item.product_id]
      );
      if (productRes.rows.length === 0) {
        throw new Error(`Product not found: ${item.product_id}`);
      }

      const price = parseFloat(productRes.rows[0].price);
      const lineTotal = price * item.quantity;
      totalAmount += lineTotal;

      resolvedItems.push({
        product_id: item.product_id,
        size: item.size,
        quantity: item.quantity,
        price,
      });
    }

    totalAmount = Math.round(totalAmount * 100) / 100;

    const orderRes = await client.query(
      'INSERT INTO orders (user_id, total_amount, address) VALUES ($1, $2, $3) RETURNING *',
      [userId, totalAmount, address]
    );
    const order = orderRes.rows[0];

    for (const item of resolvedItems) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, size, quantity, price_at_purchase) VALUES ($1, $2, $3, $4, $5)',
        [order.id, item.product_id, item.size, item.quantity, item.price]
      );

      const stockRes = await client.query(
        'UPDATE product_sizes SET stock_qty = stock_qty - $1 WHERE product_id = $2 AND size = $3 RETURNING stock_qty',
        [item.quantity, item.product_id, item.size]
      );

      if (stockRes.rows.length === 0) {
        throw new Error(`Size "${item.size}" not found for product ${item.product_id}`);
      }
      if (stockRes.rows[0].stock_qty < 0) {
        throw new Error(`Insufficient stock for product ${item.product_id} size "${item.size}"`);
      }
    }

    // Clear user's cart after successful order
    await client.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);

    await client.query('COMMIT');
    return order;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getOrdersByUser = async (userId) => {
  const res = await query(`
    SELECT o.*, 
      json_agg(json_build_object(
        'id', oi.id, 'product_id', oi.product_id, 'size', oi.size,
        'quantity', oi.quantity, 'price_at_purchase', oi.price_at_purchase,
        'name', p.name, 'brand', p.brand, 'image_url', p.image_url
      )) AS items
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE o.user_id = $1
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `, [userId]);
  return res.rows;
};

export const getOrderById = async (orderId) => {
  const orderRes = await query('SELECT * FROM orders WHERE id = $1', [orderId]);
  if (orderRes.rows.length === 0) return null;
  const order = orderRes.rows[0];

  const itemsRes = await query(`
    SELECT oi.*, p.name, p.brand, p.image_url 
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = $1
  `, [orderId]);

  order.items = itemsRes.rows;
  return order;
};

export const getAllOrders = async () => {
  const res = await query(`
    SELECT o.*, u.name AS user_name, u.email AS user_email
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    ORDER BY o.created_at DESC
  `);
  return res.rows;
};

export const updateOrderStatus = async (orderId, status) => {
  const validStatuses = ['pending', 'processing', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }
  const res = await query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, orderId]);
  return res.rows[0];
};
