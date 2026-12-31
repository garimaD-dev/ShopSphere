const express=require('express');
const createAuthMiddleware=require('../middlewares/auth.middleware');
const controller=require('../controllers/seller.controller');


const router=express.Router();


//GET /api/seller/dashboard/metrics
router.get('/metrics', createAuthMiddleware(["seller"], controller.getMetrics));

//GET /api/seller/dashboard/orders
router.get('/orders', createAuthMiddleware(["seller"], controller.getOrders));

//GET /api/seller/dashboard/products
router.get('/products', createAuthMiddleware(["seller"], controller.getProducts));