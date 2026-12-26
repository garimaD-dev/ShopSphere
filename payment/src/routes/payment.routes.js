const express=require('express');
const createAuthMiddleware=require('../middlewares/auth.middleware');
const paymentController=require('../controllers/payment.controller');


const router=express.Router();;

//POST /api/payment/create/:orderId
router.post("/create/:orderId", createAuthMiddleware([ "user" ]), paymentController.createPayment)

//POST /api/payment/verify
router.post("/verify", createAuthMiddleware([ "user" ]), paymentController.verifyPayment)

module.exports = router;

