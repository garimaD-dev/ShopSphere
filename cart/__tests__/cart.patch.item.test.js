const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');
const cartModel = require('../src/models/cart.model');

describe('PATCH /api/cart/items/:productId', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  beforeEach(async () => {
    await cartModel.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  function authToken(userId = new mongoose.Types.ObjectId().toString()) {
    const token = jwt.sign({ id: userId, role: 'user' }, process.env.JWT_SECRET);
    return { token, userId };
  }

  it('updates an item quantity when item exists in cart', async () => {
    const { token, userId } = authToken();
    const productId = new mongoose.Types.ObjectId().toString();

    await cartModel.create({
      user: userId,
      items: [{ productId, quantity: 2 }],
    });

    const res = await request(app)
      .patch(`/api/cart/items/${productId}`)
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ qty: 5 });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'Item updated');
    expect(res.body.cart.items).toHaveLength(1);
    expect(res.body.cart.items[0]).toMatchObject({
      productId,
      quantity: 5,
    });
  });

  it('returns 404 when cart does not exist', async () => {
    const { token } = authToken();
    const productId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .patch(`/api/cart/items/${productId}`)
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ qty: 2 });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message', 'Cart not found');
  });

  it('returns 404 when the item is not in the cart', async () => {
    const { token, userId } = authToken();
    await cartModel.create({
      user: userId,
      items: [{ productId: new mongoose.Types.ObjectId(), quantity: 1 }],
    });
    const missingProductId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .patch(`/api/cart/items/${missingProductId}`)
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ qty: 2 });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message', 'Item not found');
  });

  it('returns 400 for invalid productId parameter', async () => {
    const { token } = authToken();

    const res = await request(app)
      .patch('/api/cart/items/invalid-id')
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ qty: 2 });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ msg: 'Invalid Product Id format' }),
      ]),
    );
  });

  it('returns 400 for non-positive qty', async () => {
    const { token, userId } = authToken();
    const productId = new mongoose.Types.ObjectId().toString();
    await cartModel.create({
      user: userId,
      items: [{ productId, quantity: 2 }],
    });

    const res = await request(app)
      .patch(`/api/cart/items/${productId}`)
      .set('Cookie', [`tokenOfUser=${token}`])
      .send({ qty: 0 });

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
      .patch(`/api/cart/items/${productId}`)
      .send({ qty: 3 });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('message', 'Unauthorized : No token provided');
  });
});
