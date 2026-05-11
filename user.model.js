import { query } from '../config/db.js';

export const getUserById = async (id) => {
  const result = await query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows.length ? result.rows[0] : null;
};

export const updateUserProfile = async (id, name, email) => {
  const result = await query(
    'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email, role, created_at',
    [name, email, id]
  );
  return result.rows.length ? result.rows[0] : null;
};
