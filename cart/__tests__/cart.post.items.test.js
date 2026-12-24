const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');
const cartModel = require('../src/models/cart.model');

describe('POST /api/cart/items', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  beforeEach(async () => {
    await cartModel.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  const authToken = (role = 'user', userId = new mongoose.Types.ObjectId().toString()) => {
    const token = jwt.sign({ id: userId, role }, process.env.JWT_SECRET);
    return { token, userId };
  };

  it('creates a new cart and adds the item when no cart exists', async () => {
    const { token, userId } = authToken();
    const productId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post('/api/cart/items')
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ productId, qty: 2 });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'Item added to cart');
    expect(res.body.cart).toBeDefined();
    expect(res.body.cart.user).toBe(userId);
    expect(res.body.cart.items).toHaveLength(1);
    expect(res.body.cart.items[0]).toMatchObject({
      productId,
      quantity: 2,
    });
  });

  it('increments quantity when item already exists in cart', async () => {
    const { token, userId } = authToken();
    const productId = new mongoose.Types.ObjectId().toString();

    await cartModel.create({
      user: userId,
      items: [{ productId, quantity: 1 }],
    });

    const res = await request(app)
      .post('/api/cart/items')
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ productId, qty: 3 });

    expect(res.status).toBe(200);
    expect(res.body.cart.items).toHaveLength(1);
    expect(res.body.cart.items[0]).toMatchObject({
      productId,
      quantity: 4,
    });
  });

  it('returns 400 for invalid productId format', async () => {
    const { token } = authToken();

    const res = await request(app)
      .post('/api/cart/items')
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ productId: 'invalid', qty: 2 });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ msg: 'Invalid Product Id format' }),
      ]),
    );
  });

  it('returns 400 for non-positive quantity', async () => {
    const { token } = authToken();
    const productId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post('/api/cart/items')
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ productId, qty: 0 });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ msg: 'Quantity must be a positive integer' }),
      ]),
    );
  });

  it('returns 401 when token is missing', async () => {
    const productId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post('/api/cart/items')
      .send({ productId, qty: 1 });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('message', 'Unauthorized : No token provided');
  });
});
