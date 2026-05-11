import * as ProductModel from '../models/product.model.js';

export const getProducts = async (req, res, next) => {
  try {
    const { brand, minPrice, maxPrice, size } = req.query;
    const products = await ProductModel.getAllProducts({ brand, minPrice, maxPrice, size });
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await ProductModel.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, brand, price } = req.body;
    if (!name || !brand || price === undefined || price === null) {
      return res.status(400).json({ success: false, message: 'name, brand, and price are required' });
    }
    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ success: false, message: 'price must be a positive number' });
    }
    const newProduct = await ProductModel.createProduct(req.body);
    res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { sizes, ...fields } = req.body;
    if (Object.keys(fields).length === 0 && (!sizes || sizes.length === 0)) {
      return res.status(400).json({ success: false, message: 'At least one field to update is required' });
    }
    const updatedProduct = await ProductModel.updateProduct(req.params.id, req.body);
    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: updatedProduct });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await ProductModel.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: { message: 'Product deleted successfully' } });
  } catch (error) {
    next(error);
  }
};
