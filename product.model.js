import { query, getClient } from '../config/db.js';

const ALLOWED_PRODUCT_FIELDS = ['name', 'brand', 'description', 'price', 'image_url', 'category'];

export const getAllProducts = async ({ brand, minPrice, maxPrice, size } = {}) => {
  let text = 'SELECT p.* FROM products p';
  const conditions = [];
  const params = [];
  let paramCount = 1;

  if (size) {
    text += ' JOIN product_sizes ps ON p.id = ps.product_id';
    conditions.push(`ps.size = $${paramCount}`);
    params.push(size);
    paramCount++;
  }

  if (brand) {
    conditions.push(`p.brand ILIKE $${paramCount}`);
    params.push(`%${brand}%`);
    paramCount++;
  }

  if (minPrice) {
    conditions.push(`p.price >= $${paramCount}`);
    params.push(minPrice);
    paramCount++;
  }

  if (maxPrice) {
    conditions.push(`p.price <= $${paramCount}`);
    params.push(maxPrice);
    paramCount++;
  }

  if (conditions.length > 0) {
    text += ' WHERE ' + conditions.join(' AND ');
  }

  if (size) {
    text += ' GROUP BY p.id';
  }

  text += ' ORDER BY p.created_at DESC';

  const result = await query(text, params);
  return result.rows;
};

export const getProductById = async (id) => {
  const result = await query('SELECT * FROM products WHERE id = $1', [id]);
  if (result.rows.length === 0) return null;

  const product = result.rows[0];

  const sizeResult = await query('SELECT id, size, stock_qty FROM product_sizes WHERE product_id = $1', [id]);
  product.sizes = sizeResult.rows;

  return product;
};

export const createProduct = async (productData) => {
  const { name, brand, description, price, image_url, category, sizes } = productData;
  const client = await getClient();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO products (name, brand, description, price, image_url, category) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, brand, description, price, image_url, category]
    );
    const newProduct = result.rows[0];

    if (sizes && sizes.length > 0) {
      for (const sizeInfo of sizes) {
        await client.query(
          `INSERT INTO product_sizes (product_id, size, stock_qty) VALUES ($1, $2, $3)`,
          [newProduct.id, sizeInfo.size, sizeInfo.stock_qty || 0]
        );
      }
    }

    await client.query('COMMIT');
    return getProductById(newProduct.id);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const updateProduct = async (id, productData) => {
  const { sizes, ...updateData } = productData;
  const client = await getClient();

  try {
    await client.query('BEGIN');

    // Update product fields
    const fields = [];
    const params = [id];
    let paramCount = 2;

    Object.keys(updateData).forEach((key) => {
      if (ALLOWED_PRODUCT_FIELDS.includes(key) && updateData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        params.push(updateData[key]);
        paramCount++;
      }
    });

    if (fields.length > 0) {
      await client.query(
        `UPDATE products SET ${fields.join(', ')} WHERE id = $1`,
        params
      );
    }

    // Replace sizes: delete old, insert new
    if (sizes && Array.isArray(sizes)) {
      await client.query('DELETE FROM product_sizes WHERE product_id = $1', [id]);
      for (const sizeInfo of sizes) {
        await client.query(
          `INSERT INTO product_sizes (product_id, size, stock_qty) VALUES ($1, $2, $3)`,
          [id, sizeInfo.size, sizeInfo.stock_qty || 0]
        );
      }
    }

    await client.query('COMMIT');
    return getProductById(id);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const deleteProduct = async (id) => {
  const result = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
  return result.rows.length > 0;
};
