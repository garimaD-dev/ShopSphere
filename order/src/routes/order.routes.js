const express=require('express');
const createAuthMiddleware=require('../middlewares/auth.middleware');
const orderController=require('../controllers/order.controller');
const validationMiddleware=require('../middlewares/validator.middleware');

const router=express.Router();

//POST /api/orders/
router.post('/', createAuthMiddleware(['buyer']),validationMiddleware.createAddressValidations, orderController.createOrder);

//GET /api/orders/me
router.get('/me',createAuthMiddleware(['buyer']), orderController.getMyOrders);

//GET /api/orders/:id
router.get('/:id', createAuthMiddleware(['buyer', 'admin']),orderController.getOrdersById);

//POST /api/orders/:id/cancel
router.post('/:id/cancel', createAuthMiddleware(['buyer']),orderController.cancelOrderById);

//PATCH /api/orders/:id/address
router.patch('/:id/address', createAuthMiddleware(['buyer']), validationMiddleware.updateAddressValidations, orderController.updateOrderAddress);



module.exports=router 