import { query } from '../config/db.js';

export const getCartByUser = async (userId) => {
  const result = await query(`
    SELECT
      c.id, c.quantity, c.size, c.product_id, c.user_id,
      p.name, p.brand, p.price, p.image_url
    FROM cart_items c
    JOIN products p ON c.product_id = p.id
    WHERE c.user_id = $1
    ORDER BY c.id ASC
  `, [userId]);
  return result.rows;
};

export const addToCart = async (userId, productId, size, quantity = 1) => {
  const result = await query(`
    INSERT INTO cart_items (user_id, product_id, size, quantity)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id, product_id, size)
    DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
    RETURNING *
  `, [userId, productId, size, quantity]);
  return result.rows[0];
};

export const updateCartItem = async (cartItemId, userId, quantity) => {
  const result = await query(`
    UPDATE cart_items
    SET quantity = $1
    WHERE id = $2 AND user_id = $3
    RETURNING *
  `, [quantity, cartItemId, userId]);
  return result.rows[0];
};

export const removeCartItem = async (cartItemId, userId) => {
  const result = await query(
    'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING id',
    [cartItemId, userId]
  );
  return result.rows.length > 0;
};
