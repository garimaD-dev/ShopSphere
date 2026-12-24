const mongoose=require('mongoose');

const addressSchema= new mongoose.Schema({
    street:{
        required:true,
        type:String
    },
    city:{
        type:String,
        required:true
    },
    state:{
        type:String,
        required:true
    },
    pincode:{
        type:String,
        required:true
    },
    country:{
        type:String,
        required:true
    },
    isDefault:{
        type:Boolean,
        default:false
    }
})


const orderSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        required:true
    },
    items:[{
        product:{
            type:mongoose.Schema.Types.ObjectId,
            required:true
        },
        quantity:{
            type:Number,
            min:1,
            default:1
        },
        price:{
            amount:{
                type:Number,
                required:true
            },
            currency:{
                type:String,
                required:true,
                enum:["USD","INR"]
            },
        }
    }],
    status:{
        type:String,
        enum:["Pending","Confirmed","Cancelled","Shipped","Delivered"]
    },
    totalPrice:{
        amount:{
            type:Number,
            required:true
        },
        currency:{
            type:String,
            required:true,
            enum:["USD","INR"]
        }
    },
    shippingAddress:{
        type:addressSchema,
        required:true,
    }
},{timestamps:true});

const orderModel=mongoose.model("order",orderSchema);

module.exports=orderModel;