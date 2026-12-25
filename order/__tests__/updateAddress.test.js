const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const orderModel = require('../src/models/order.model');
const app = require('../src/app');

describe('PATCH /api/orders/:id/address', () => {
  let ownerId;
  let otherUserId;
  let ownerToken;
  let otherToken;
  let adminToken;
  let orderId;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';
    ownerId = new mongoose.Types.ObjectId();
    otherUserId = new mongoose.Types.ObjectId();

    ownerToken = jwt.sign({ id: ownerId.toString(), role: 'buyer' }, process.env.JWT_SECRET);
    otherToken = jwt.sign({ id: otherUserId.toString(), role: 'buyer' }, process.env.JWT_SECRET);
    adminToken = jwt.sign({ id: new mongoose.Types.ObjectId().toString(), role: 'admin' }, process.env.JWT_SECRET);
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

  it('updates shipping address for owner when order is Pending', async () => {
    const newAddress = {
      shippingAddress: {
        street: '99 New St',
        city: 'Newcity',
        state: 'Newstate',
        pincode: '12345',
        country: 'Newcountry'
      }
    };

    const res = await request(app)
      .patch(`/api/orders/${orderId}/address`)
      .set('Cookie', [`tokenOfUser=${ownerToken}`])
      .send(newAddress);

    expect(res.status).toBe(200);
    expect(res.body.order).toBeDefined();
    expect(res.body.order.shippingAddress.street).toBe(newAddress.shippingAddress.street);
  });

  it('returns 401 when no token provided', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/address`)
      .send({ shippingAddress: { street: 'x' } });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'Unauthorized : No token provided' });
  });

  it("returns 403 when a different user attempts update", async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/address`)
      .set('Cookie', [`tokenOfUser=${otherToken}`])
      .send({ shippingAddress: { street: 'x' } });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ message: "Forbidden : You don't have access to this order" });
  });

  it("returns 409 when order status is not Pending", async () => {
    const shippedOrder = await orderModel.create({
      user: ownerId,
      items: [
        {
          product: new mongoose.Types.ObjectId(),
          quantity: 1,
          price: { amount: 30, currency: 'INR' }
        }
      ],
      status: 'Shipped',
      totalPrice: { amount: 30, currency: 'INR' },
      shippingAddress: {
        street: '20 Owner St',
        city: 'City',
        state: 'State',
        pincode: '00000',
        country: 'Country',
        isDefault: true
      }
    });

    const res = await request(app)
      .patch(`/api/orders/${shippedOrder._id.toString()}/address`)
      .set('Cookie', [`tokenOfUser=${ownerToken}`])
      .send({ shippingAddress: { street: 'x' } });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ message: "Order address can't be updated" });
  });

  it('returns 400 for invalid address data (pincode too short)', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/address`)
      .set('Cookie', [`tokenOfUser=${ownerToken}`])
      .send({ shippingAddress: { pincode: '12' } });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message', 'Missing required fields');
  });

  it('returns 403 when role not allowed (admin)', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/address`)
      .set('Cookie', [`tokenOfUser=${adminToken}`])
      .send({ shippingAddress: { street: 'x' } });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ message: 'Forbidden: Insufficient permissions' });
  });
});
