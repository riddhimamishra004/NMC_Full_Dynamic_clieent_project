import { Cart } from '../models/index.js';

export async function getCart(req, res) {
  const items = await Cart.find({ userId: req.user.id }).populate('productId');
  const shaped = items.map((i) => ({
    id: i._id,
    productId: i.productId._id,
    quantity: i.quantity,
    name: i.productId.name,
    price: i.productId.price,
    bvValue: i.productId.bvValue,
    images: i.productId.images,
  }));
  res.json({ items: shaped });
}

export async function addToCart(req, res) {
  const { productId, quantity = 1 } = req.body;
  const existing = await Cart.findOne({ userId: req.user.id, productId });

  if (existing) {
    existing.quantity += quantity;
    await existing.save();
  } else {
    await Cart.create({ userId: req.user.id, productId, quantity });
  }
  res.json({ message: 'Added to cart' });
}

export async function updateCartItem(req, res) {
  const { quantity } = req.body;
  if (quantity <= 0) {
    await Cart.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  } else {
    await Cart.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { quantity });
  }
  res.json({ message: 'Cart updated' });
}

export async function removeFromCart(req, res) {
  await Cart.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  res.json({ message: 'Item removed' });
}
