const mongoose = require("mongoose");
const orderSchema = require("../../Model/orderModel")
const addresValidation = require("../../validation/addressValidation")
const product = require("../../Model/itemsModel")

const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No order items provided",
      });
    }

    const addressError = addresValidation(shippingAddress);
    if (addressError) {
      return res.status(400).json({
        success: false,
        message: addressError,
      });
    }

    const productIds = items.map((item) => item._id);

    const allValidId = productIds.every((id) => mongoose.Types.ObjectId.isValid(id));

    if (!allValidId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id in cart",
      });
    }

    const products = await product.find({ _id: { $in: productIds } });

    if (products.length !== items.length) {
      return res.status(404).json({
        success: false,
        message: "Some products not found",
      });
    }
    //fast access
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    let itemsPrice = 0;
    const orderItems = [];

    for (const cartItem of items) {
      const productId = String(cartItem._id || cartItem.productId);
      const dbProduct = productMap.get(productId);

      if (!dbProduct) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${productId}`,
        });
      }

      const quantity = Number(cartItem.quantity);

      if (!quantity || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for ${dbProduct.title}`,
        });
      }

      if (dbProduct.total_product < quantity) {
        return res.status(400).json({
          success: false,
          message: `${dbProduct.title} is out of stock`,
        });
      }

      const subtotal = dbProduct.price * quantity;
      itemsPrice += subtotal;

      orderItems.push({
        productId: dbProduct._id,
        title: dbProduct.title,
        price: dbProduct.price,
        quantity,
        subtotal,
      });
    }

    const shippingPrice = itemsPrice > 999 ? 0 : 60;
    const taxPrice = Math.round(itemsPrice * 0.05);
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    const order = await orderSchema.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || "COD",
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    for (const item of orderItems) {
      await product.findByIdAndUpdate(item.productId, {
        $inc: { total_product: -item.quantity },
      });
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getOrder = async (req, res) => {
  try {
    const result = await orderSchema.find({ user: req.user });
    if (result.length===0) {
      return res.status(404).json({
        success: false,
        message: "Your Order is an Empty"
      })
    }
    return res.status(200).json({
      success: true,
      message: "All Order Fetch Successfully",
      data: result
    })

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

const getSingleOrder = async (req, res) => {
  try {
    const {id}=req.params;
    const result=await orderSchema.findById(id);
    if (!result) {
      return res.status(404).json({
        success:false,
        message:"Order not found"
      })
    }
    return res.status(200).json({
      success:true,
      message:"Fetch User Order",
      data:result
    })


  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

const updateOrderStause = async (req, res) => {
  try {
     
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

const getAllOrder = async (req, res) => {
  try {
    const result = await orderSchema.find()
      .populate("user", "fullName userEmail")
      .sort({ createdAt: -1 });

    if (result.length == 0) {
      return res.status(404).json({
        success: false,
        message: "Order not recived"
      })
    }
    return res.status(200).json({
      success: true,
      message: "All Order Fetch successfully",
      data: result
    })

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

module.exports = { createOrder, getOrder, getSingleOrder, updateOrderStause, getAllOrder };