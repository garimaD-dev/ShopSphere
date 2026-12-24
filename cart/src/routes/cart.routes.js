const express=require('express');
const createAuthMiddleware=require('../middlewares/auth.middleware');
const validator=require('../middlewares/validator.middleware');
const cartController=require('../controllers/cart.controller');



const router=express.Router();

//GET /api/cart/
router.get('/',createAuthMiddleware(["buyer"]), cartController.getCart);

//POST /api/cart/items
router.post('/items',validator.validateAddItemToCart, createAuthMiddleware(["buyer"]),cartController.addItemToCart);

//PATCH /api/cart/items/:productId
router.patch('/items/:productId', validator.validateUpdateCartItem, createAuthMiddleware(["user"]), cartController.updateItemQuantity);





module.exports=router;