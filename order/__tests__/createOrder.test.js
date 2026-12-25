const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');
const axios = require('axios');

jest.mock('axios');

let userId;
let productId;
let validToken;

describe('POST /api/orders', () => {

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';

    userId = new mongoose.Types.ObjectId();
    productId = new mongoose.Types.ObjectId();

    validToken = jwt.sign(
      {
        id: userId.toString(),
        role: 'buyer'
      },
      process.env.JWT_SECRET
    );
  });

  afterAll(() => {
    jest.resetAllMocks();
  });

  it('returns 201 and created order payload when cart service responds', async () => {
    const mockCart = {
      cart: {
        items: [
          {
            productId: productId.toString(),
            quantity: 1
          }
        ]
      }
    };

    const mockProduct = {
      _id: productId.toString(),
      title: 'Test Product',
      stock: 10,
      price: {
        amount: 100,
        currency: 'USD'
      }
    };

    axios.get
      .mockResolvedValueOnce({
        data: mockCart
      })
      .mockResolvedValueOnce({
        data: {
          data: mockProduct
        }
      });

    const response = await request(app)
      .post('/api/orders')
      .set('Cookie', [`tokenOfUser=${validToken}`])
      .send({
        shippingAddress: {
          street: '123 Main Street',
          city: 'New York',
          state: 'New York',
          pincode: '10001',
          country: 'USA',
          isDefault: true
        }
      });

    expect(response.status).toBe(201);

    expect(response.body).toMatchObject({
      message: 'Order created successfully',
      order: expect.objectContaining({
        user: userId.toString(),
        status: 'Pending',
        totalPrice: {
          amount: 100,
          currency: 'INR'
        }
      })
    });

    expect(axios.get).toHaveBeenNthCalledWith(
      1,
      'http://localhost:3002/api/cart',
      {
        headers: {
          Authorization: `Bearer ${validToken}`
        }
      }
    );

    expect(axios.get).toHaveBeenNthCalledWith(
      2,
      `http://localhost:3001/api/products/${productId.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${validToken}`
        }
      }
    );
  });

  it('returns 401 when no auth token is provided', async () => {
    const response = await request(app)
      .post('/api/orders')
      .send({});

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Unauthorized : No token provided' });
  });

  it('returns 403 when token role is not allowed', async () => {
    const forbiddenToken = jwt.sign({ id: 'user-id', role: 'admin' }, 'test-secret');
    const response = await request(app)
      .post('/api/orders')
      .set('Cookie', [`tokenOfUser=${forbiddenToken}`])
      .send({});

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Forbidden: Insufficient permissions' });
  });
});
