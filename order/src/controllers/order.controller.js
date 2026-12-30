const orderModel=require('../models/order.model');
const axios=require('axios');
const {publishToQueue}=require('../broker/broker');

async function createOrder(req,res){
    const user=req.user;
    const token=req.cookies?.tokenOfUser || req.headers?.authorization?.split(' ')[1];

    try{
        //fetch user cart from cart services 
        const cartResponse=await axios.get(`http://localhost:3002/api/cart`,{
            headers:{
                Authorization :`Bearer ${token}`
            }
        });

        //console.log("Cart Response:", cartResponse.data);

        const products= await Promise.all(cartResponse.data.cart.items.map(async(item)=>{
            return (await axios.get(`http://localhost:3001/api/products/${item.productId}`,{
                headers:{
                    Authorization: `Bearer ${token}`
                }
            })).data.data
        }))

        //console.log("Products fetched :", products);

        let priceAmount=0;
        const orderItems= cartResponse.data.cart.items.map((item,index)=>{
            const product=products.find(p=>p._id===item.productId);

            //if not in stock, does not allow order creation 
            if(product.stock<item.quantity){
                throw new Error(`Product ${product.title} is out of stock or insufficient stock`);
            }

            const itemTotal=product.price.amount*item.quantity;
            priceAmount+=itemTotal;

            return {
                product:item.productId,
                quantity:item.quantity,
                price:{
                    amount:itemTotal,
                    currency:product.price.currency
                }
            }
        })

        //console.log("Total price amount", priceAmount);
        //console.log(orderItems);
        const userId=user.id ||user._id;
        const order=await orderModel.create({
            user:userId,
            items:orderItems,
            status:"Pending",
            totalPrice:{
                amount:priceAmount,
                currency:"INR"
            },
            shippingAddress:req.body.shippingAddress
        })

        //publish order created event to RabbitMQ
        await publishToQueue("ORDER_SELLER_DASHBOARD.ORDER_CREATED", order);

        return res.status(201).json({
            message: "Order created successfully",
            order
        });
    }
    catch(err){
         console.log("Order creation failed!");
        return res.status(500).json({
            message:"Internal server error",
            error:err.message
        });
    }
}

async function getMyOrders(req,res){
    const user=req.user;
    const page=parseInt(req.query.apge) ||1;
    const limit=parseInt(req.query.limit) ||10;
    const skip=(page-1)*limit;

    try{
        const userId=user.id || user._id;
        const orders=await orderModel.find({
            user:userId
        })
        const totalOrders= await orderModel.countDocuments({
            user:userId
        })

        res.status(200).json({
            orders,
            meta:{
                total:totalOrders,
                page,
                limit
            }
        })
    }
    catch(err){
        res.status(500).json({
            message:"Internal Server error",
            error:err.message
        })
    }
}

async function getOrdersById(req,res){
    const user=req.user;
    const orderId=req.params.id;
    try{
        const order=await orderModel.findById(orderId).exec();
        if(!order){
            return res.status(400).json({
                message:"Order not found"
            })
        }
        const userId=user.id || user._id;
        
        if(order.user.toString()!==userId){
            return res.status(403).json({
                message:"Forbidden : You don't have access to this order"
            })
        }
        res.status(200).json({
            order
        })
    }
    catch(err){
        res.status(500).json({
            message:"Internal server error",
            error:err.message
        })
    }
}

async function cancelOrderById(req,res){
    const user=req.user;
    const orderId=req.params.id;
    try{
        const order=await orderModel.findById(orderId);
        if(!order){
            return res.status(400).json({
                message:"order not found"
            })
        }
        const userId=user.id || user._id;
        if(order.user.toString()!==userId){
            return res.status(403).json({
                message:"Forbidden : You don't have access to this order"
            })
        }

        //only pending orders can be cancelled
        if(order.status!=="Pending"){
            return res.status(409).json({
                message:"Order can't be cancelled at this stage"
            })
        }
        order.status="Cancelled";
        await order.save();
        res.status(200).json({
            order
        })
    }
    catch(err){
        res.status(500).json({
            message:"Internal Server error",
            error:err.message
        })
    }
}

async function updateOrderAddress(req,res){
    const user=req.user;
    const orderId=req.params.id;
    try{
        const order=await orderModel.findById(orderId);
        if(!order){
            return res.status(400).json({
                message:"Order not found"
            })
        }
        const userId=user.id || user._id;
        if(order.user.toString()!==userId){
            return res.status(403).json({
                message:"Forbidden : You don't have access to this order"
            })
        }

        if(order.status!=="Pending"){
            return res.status(409).json({
                message:"Order address can't be updated"
            })
        }

        order.shippingAddress={
            street: req.body.shippingAddress.street,
            city: req.body.shippingAddress.city,
            state: req.body.shippingAddress.state,
            pincode: req.body.shippingAddress.pincode,
            country: req.body.shippingAddress.country
        }
        await order.save();
        res.status(200).json({
            order
        })
    }
    catch(err){
        res.status(500).json({
            message:"Internal Server error",
            error:err.message
        })
    }
}


module.exports={
    createOrder,
    getMyOrders,
    getOrdersById,
    cancelOrderById,
    updateOrderAddress
};