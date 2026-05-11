import pg from 'pg';
import env from './env.js';

const { Pool } = pg;

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
});

export const query = (text, params) => pool.query(text, params);

export const getClient = () => pool.connect();

export const testConnection = async () => {
  try {
    await pool.query('SELECT NOW()');
    console.log('PostgreSQL Database connected successfully');
  } catch (err) {
    console.error('PostgreSQL Connection Error:', err.message);
    process.exit(1);
  }
};
