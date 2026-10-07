import express from "express";
import requireUser from "#middleware/requireUser";
import { getProductById } from "#db/queries/products";

import {
  createOrder,
  getOrderById,
  getOrdersByUser,
  getProductsByOrder,
  addProductToOrder,
} from "#db/queries/orders";

const router = express.Router();
router.post("/", requireUser, async (req, res, next) => {
  try {
    const { date } = req.body;

    if (!date) {
      return res.status(400).send("Date is required.");
    }

    const order = await createOrder(date, req.user.id);

    res.status(201).send(order);
  } catch (error) {
    next(error);
  }
});

router.get("/", requireUser, async (req, res, next) => {
  try {
    const orders = await getOrdersByUser(req.user.id);

    res.send(orders);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", requireUser, async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).send("Order not found.");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("You do not own this order.");
    }

    res.send(order);
  } catch (error) {
    next(error);
  }
});

router.get("/:id/products", requireUser, async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).send("Order not found.");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("You do not own this order.");
    }

    const products = await getProductsByOrder(req.params.id);

    res.send(products);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/products", requireUser, async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).send("Order not found.");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("You do not own this order.");
    }

    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).send("Product ID and quantity are required.");
    }

    const product = await getProductById(productId);

    if (!product) {
      return res.status(400).send("Product not found.");
    }

    const orderProduct = await addProductToOrder(
      req.params.id,
      productId,
      quantity,
    );

    res.status(201).send(orderProduct);
  } catch (error) {
    next(error);
  }
});

export default router;
