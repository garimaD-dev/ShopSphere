const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const orderModel = require('../src/models/order.model');
const app = require('../src/app');

describe('GET /api/orders/me', () => {
  let userId2;
  let validToken2;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret';

    userId2 = new mongoose.Types.ObjectId();

    validToken2 = jwt.sign(
      {
        id: userId2.toString(),
        role: 'buyer'
      },
      process.env.JWT_SECRET
    );

    // create some orders for this user
    await orderModel.create([
      {
        user: userId2,
        items: [
          {
            product: new mongoose.Types.ObjectId(),
            quantity: 1,
            price: { amount: 50, currency: 'INR' }
          }
        ],
        status: 'Pending',
        totalPrice: { amount: 50, currency: 'INR' },
        shippingAddress: {
          street: '1 Test St',
          city: 'City',
          state: 'State',
          pincode: '00000',
          country: 'Country',
          isDefault: true
        }
      },
      {
        user: userId2,
        items: [
          {
            product: new mongoose.Types.ObjectId(),
            quantity: 2,
            price: { amount: 100, currency: 'INR' }
          }
        ],
        status: 'Confirmed',
        totalPrice: { amount: 100, currency: 'INR' },
        shippingAddress: {
          street: '2 Test St',
          city: 'City',
          state: 'State',
          pincode: '00000',
          country: 'Country',
          isDefault: false
        }
      }
    ]);
  });

  afterAll(async () => {
    // cleanup created orders
    await orderModel.deleteMany({ user: userId2 });
  });

  it('returns 200 with the user orders and meta', async () => {
    const response = await request(app)
      .get('/api/orders/me')
      .set('Cookie', [`tokenOfUser=${validToken2}`]);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.orders)).toBe(true);
    expect(response.body.meta).toMatchObject({
      total: 2,
      page: 1,
      limit: 10
    });
  });

  it('returns 401 when no auth token is provided', async () => {
    const response = await request(app).get('/api/orders/me');
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Unauthorized : No token provided' });
  });

  it('returns 403 when token role is not allowed', async () => {
    const forbiddenToken = jwt.sign({ id: 'user-id', role: 'admin' }, 'test-secret');
    const response = await request(app)
      .get('/api/orders/me')
      .set('Cookie', [`tokenOfUser=${forbiddenToken}`]);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Forbidden: Insufficient permissions' });
  });
});
