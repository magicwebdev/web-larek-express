import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";
import BadRequestError from "../errors/bad-request-error";
import Product from "../models/product";

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { total, items } = req.body;

    const products = await Product.find({ _id: { $in: items } });
    const productsById = new Map(products.map((p) => [p._id.toString(), p]));

    let sum = 0;
    for (const id of items) {
      const product = productsById.get(id);
      if (!product) {
        return next(new BadRequestError(`Товар с id ${id} не найден`));
      }
      if (product.price === null) {
        return next(new BadRequestError(`Товар с id ${id} не продаётся`));
      }
      sum += product.price;
    }

    if (sum !== total) {
      return next(new BadRequestError("Неверная сумма заказа"));
    }

    return res.send({ id: randomUUID(), total });
  } catch (err) {
    return next(err);
  }
};