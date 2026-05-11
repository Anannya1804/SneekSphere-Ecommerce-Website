import { query } from '../config/db.js';

export const getWishlistByUser = async (userId) => {
  const result = await query(`
    SELECT
      w.id as wishlist_item_id, w.added_at, w.product_id, w.user_id,
      p.name, p.brand, p.price, p.image_url
    FROM wishlist_items w
    JOIN products p ON w.product_id = p.id
    WHERE w.user_id = $1
    ORDER BY w.added_at DESC
  `, [userId]);
  return result.rows;
};

export const addToWishlist = async (userId, productId) => {
  const result = await query(`
    INSERT INTO wishlist_items (user_id, product_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, product_id) DO NOTHING
    RETURNING *
  `, [userId, productId]);
  
  if (result.rows.length === 0) {
    // Item already exists — fetch and return it for consistent response shape
    const existing = await query(
      'SELECT * FROM wishlist_items WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );
    return existing.rows[0];
  }
  return result.rows[0];
};

export const removeFromWishlist = async (userId, productId) => {
  const result = await query(
    'DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2 RETURNING id',
    [userId, productId]
  );
  return result.rows.length > 0;
};
