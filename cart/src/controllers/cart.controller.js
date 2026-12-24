const cartModel=require('../models/cart.model');
const mongoose=require('mongoose')

async function getCart(req,res){
    const user=req.user;
    const userId=user.id || user._id;
    let cart=await cartModel.findOne({
        user:userId
    })
    if(!cart){
        cart= new cartModel({
            user:userId,
            items:[]
        });
        await cart.save();
    }
    res.status(200).json({
        cart,
        total:{
            itemCount:cart.items.length,
            totalQuantity: cart.items.reduce((sum, item)=>sum + item.quantity, 0)
        }
    })
}

async function addItemToCart(req,res){
    const {productId, qty}=req.body;

    const user=req.user;
    const userId = user.id || user._id;

    let cart=await cartModel.findOne({user: userId});

    if(!cart){
        cart = new cartModel({
            user: userId,
            items:[]
        });
    }

    const existingItemIndex=cart.items.findIndex(item=>item.productId.toString()===productId);

    if(existingItemIndex>=0){
        cart.items[existingItemIndex].quantity+=qty;
    }
    else{
        cart.items.push({
            productId,
            quantity:qty
        });
    }

    await cart.save()

    return res.status(200).json({
        message:"Item added to cart",
        cart
    })

}

async function updateItemQuantity(req,res){
    const {productId}=req.params;
    const {qty}=req.body;
    const user=req.user;
    const userId=user.id || user._id;
    const cart=await cartModel.findOne({
        user:userId
    });
    if(!cart){
        return res.status(404).json({
            message:"Cart not found"
        })
    }
    const existingItemIndex=cart.items.findIndex(item=>item.productId.toString()===productId);
    if(existingItemIndex<0){
        return res.status(404).json({
            message:"Item not found"
        })
    }
    cart.items[existingItemIndex].quantity=qty;

    await cart.save();

    return res.status(200).json({
        message:"Item updated",
        cart
    })
}


module.exports={
    addItemToCart,
    updateItemQuantity,
    getCart,
}