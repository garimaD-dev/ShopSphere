const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const orderModel = require('../src/models/order.model');
const app = require('../src/app');

describe('GET /api/orders/:id', () => {
  let ownerId;
  let otherUserId;
  let ownerToken;
  let otherToken;
  let orderId;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret';

    ownerId = new mongoose.Types.ObjectId();
    otherUserId = new mongoose.Types.ObjectId();

    ownerToken = jwt.sign({ id: ownerId.toString(), role: 'buyer' }, process.env.JWT_SECRET);
    otherToken = jwt.sign({ id: otherUserId.toString(), role: 'buyer' }, process.env.JWT_SECRET);
  });

  beforeEach(async () => {
    const order = await orderModel.create({
      user: ownerId,
      items: [
        {
          product: new mongoose.Types.ObjectId(),
          quantity: 1,
          price: { amount: 20, currency: 'INR' }
        }
      ],
      status: 'Pending',
      totalPrice: { amount: 20, currency: 'INR' },
      shippingAddress: {
        street: '10 Owner St',
        city: 'City',
        state: 'State',
        pincode: '00000',
        country: 'Country',
        isDefault: true
      }
    });

    orderId = order._id.toString();
  });

  afterEach(async () => {
    await orderModel.deleteMany({});
  });

  it('returns 200 and the order when requested by the owner', async () => {
    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Cookie', [`tokenOfUser=${ownerToken}`]);

    expect(res.status).toBe(200);
    expect(res.body.order).toBeDefined();
    expect(res.body.order._id).toBe(orderId);
  });

  it('returns 401 when no token provided', async () => {
    const res = await request(app).get(`/api/orders/${orderId}`);
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'Unauthorized : No token provided' });
  });

  it("returns 403 when a different user requests the order", async () => {
    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Cookie', [`tokenOfUser=${otherToken}`]);

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ message: "Forbidden : You don't have access to this order" });
  });
});
