const Product = require('../models/Product');

// @desc    Fetch all products
// @route   GET /api/products
const getProducts = async (req, res) => {
  const pageSize = 12;
  const page = Number(req.query.pageNumber) || 1;
  const keyword = req.query.keyword ? {
    name: {
      $regex: req.query.keyword,
      $options: 'i'
    }
  } : {};
  const categoryFilter = req.query.category ? { category: req.query.category } : {};
  const sellerFilter = req.query.sellerId ? { user: req.query.sellerId } : {};

  const query = { ...keyword, ...categoryFilter, ...sellerFilter };

  const count = await Product.countDocuments(query);
  
  let productQuery = Product.find(query);
  if (req.query.sort) {
    productQuery = productQuery.sort(req.query.sort);
  }
  
  const products = await productQuery
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({ products, page, pages: Math.ceil(count / pageSize) });
};

// @desc    Fetch single product
// @route   GET /api/products/:id
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

// @desc    Fetch products for autocomplete
// @route   GET /api/products/autocomplete
const getAutocomplete = async (req, res) => {
  const keyword = req.query.keyword ? {
    name: {
      $regex: req.query.keyword,
      $options: 'i'
    }
  } : {};

  const products = await Product.find({ ...keyword }).select('name category').limit(5);
  res.json(products);
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    if (req.user.role === 'seller' && product.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this product' });
    }
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

// @desc    Create a product
// @route   POST /api/products
const createProduct = async (req, res) => {
  const { name, price, description, images, brand, category, countInStock } = req.body;
  const product = new Product({
    name: name || 'Sample name',
    price: price || 0,
    user: req.user._id,
    image: (images && images.length > 0) ? images[0] : '/images/sample.jpg',
    images: images || [],
    brand: brand || 'Sample brand',
    category: category || 'Sample category',
    countInStock: countInStock || 0,
    numReviews: 0,
    description: description || 'Sample description',
  });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
};

// @desc    Update a product
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
  const { name, price, description, image, images, brand, category, countInStock } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    if (req.user.role === 'seller' && product.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this product' });
    }

    product.name = name || product.name;
    product.price = price !== undefined ? price : product.price;
    product.description = description || product.description;
    
    if (images && images.length > 0) {
      product.images = images;
      product.image = images[0]; // Set primary image
    } else if (image) {
      product.image = image;
    }

    product.brand = brand || product.brand;
    product.category = category || product.category;
    product.countInStock = countInStock !== undefined ? countInStock : product.countInStock;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

module.exports = { 
    getProducts, 
    getProductById, 
    getAutocomplete, 
    deleteProduct, 
    createProduct, 
    updateProduct 
};
