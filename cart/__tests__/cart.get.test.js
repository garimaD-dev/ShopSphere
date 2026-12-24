const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');
const cartModel = require('../src/models/cart.model');

describe('GET /api/cart/', () => {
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

  it('creates and returns an empty cart when none exists', async () => {
    const { token, userId } = authToken();

    const res = await request(app)
      .get('/api/cart/')
      .set('Cookie', [`tokenOfUser=${token}`]);

    expect(res.status).toBe(200);
    expect(res.body.cart).toBeDefined();
    expect(res.body.cart.user).toBe(userId);
    expect(res.body.cart.items).toHaveLength(0);
    expect(res.body.total).toMatchObject({ itemCount: 0, totalQuantity: 0 });
  });

  it('returns existing cart with correct totals', async () => {
    const { token, userId } = authToken();
    const productA = new mongoose.Types.ObjectId().toString();
    const productB = new mongoose.Types.ObjectId().toString();

    await cartModel.create({
      user: userId,
      items: [
        { productId: productA, quantity: 2 },
        { productId: productB, quantity: 3 },
      ],
    });

    const res = await request(app)
      .get('/api/cart/')
      .set('Cookie', [`tokenOfUser=${token}`]);

    expect(res.status).toBe(200);
    expect(res.body.cart.items).toHaveLength(2);
    expect(res.body.total).toMatchObject({ itemCount: 2, totalQuantity: 5 });
  });

  it('returns 401 when token is missing', async () => {
    const res = await request(app).get('/api/cart/');

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('message', 'Unauthorized : No token provided');
  });
});
