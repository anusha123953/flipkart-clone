const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// PLACE ORDER
router.post("/", protect, async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Cart is empty"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    message: "Invalid quantity"
                });
            }

            const product = await Product.findById(item.productId);

            if (!product || product.stock < quantity) {
                return res.status(400).json({
                    message: "Product unavailable or insufficient stock"
                });
            }

            totalAmount += product.price * quantity;

            orderItems.push({
                product: product._id,
                quantity: quantity
            });
        }

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            totalAmount: totalAmount
        });

        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: {
                    stock: -item.quantity
                }
            });
        }

        return res.status(201).json({
            message: "Order placed successfully",
            order: order
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: error.message
        });
    }
});

// GET MY ORDERS
router.get("/my-orders", protect, async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user.id
        }).populate("items.product");

        return res.status(200).json(orders);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;