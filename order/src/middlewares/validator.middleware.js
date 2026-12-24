const {body, validationResult}=require('express-validator');

const respondWithValidationErrors=(req,res,next)=>{
    const errors=validationResult(req);

    if(!errors.isEmpty()){
        return res.status(400).json({
            message:"Missing required fields",
            errors:errors.array(),
        });
    }
    next();
}

const updateAddressValidations=[
    body('shippingAddress.street')
        .optional()
        .isString()
        .withMessage("Street must be a string")
        .bail()
        .notEmpty()
        .withMessage("Street is required")
        .bail(),
    body('shippingAddress.city')
        .optional()
        .isString()
        .withMessage("City must be a string")
        .bail()
        .notEmpty()
        .withMessage("City is required")
        .bail(),
    body('shippingAddress.state')
        .optional()
        .isString()
        .withMessage("State must be a string")
        .bail()
        .notEmpty()
        .withMessage("State is required")
        .bail(),
    body('shippingAddress.pincode')
        .optional()
        .isString()
        .withMessage("Pincode must be a string")
        .bail()
        .notEmpty()
        .withMessage("Pincode is required")
        .bail()
        .matches(/^\d{4,}$/)
        .withMessage("Pincode must be of atleast 4 digits")
        .bail(),
    body('shippingAddress.country')
        .optional()
        .isString()
        .withMessage("Country must be a string")
        .bail()
        .notEmpty()
        .withMessage("Country is required")
        .bail(),
    respondWithValidationErrors
]

const createAddressValidations=[
    body("shippingAddress.street")
        .isString()
        .withMessage("Street must be a string")
        .bail()
        .notEmpty()
        .withMessage("Street is required")
        .bail(),
    body("shippingAddress.city")
        .isString()
        .withMessage("City must be a string")
        .bail()
        .notEmpty()
        .withMessage("City is required")
        .bail(),
    body("shippingAddress.state")
        .isString()
        .withMessage("State must be a string")
        .bail()
        .notEmpty()
        .withMessage("State is required")
        .bail(),
    body("shippingAddress.pincode")
        .isString()
        .withMessage("Pincode must be a string")
        .bail()
        .notEmpty()
        .withMessage("Pincode is required")
        .bail(),
    body("shippingAddress.country")
        .isString()
        .withMessage("Country must be a string")
        .bail()
        .notEmpty()
        .withMessage("Country is required")
        .bail(),
    body("shippingAddress.isDefault")
        .optional()
        .isBoolean()
        .withMessage("isDeafault must be boolean")
        .bail(),
    respondWithValidationErrors
]

module.exports={
    createAddressValidations,
    updateAddressValidations,
}