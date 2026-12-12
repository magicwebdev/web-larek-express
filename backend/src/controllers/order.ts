import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";
import BadRequestError from "../errors/bad-request-error";
import mongoose from "mongoose";
import validator from "validator";
import Product from "../models/product";

const PAYMENT_METHODS = ["card", "online"];

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { payment, email, phone, address, total, items } = req.body;

    if (!PAYMENT_METHODS.includes(payment)) {
      return next(new BadRequestError("Поле payment должно быть card или online"));
    }
    if (!isNonEmptyString(email) || !validator.isEmail(email)) {
      return next(new BadRequestError("Некорректный email"));
    }
    if (!isNonEmptyString(phone)) {
      return next(new BadRequestError("Поле phone обязательно"));
    }
    if (!isNonEmptyString(address)) {
      return next(new BadRequestError("Поле address обязательно"));
    }
    if (typeof total !== "number" || !Number.isFinite(total)) {
      return next(new BadRequestError("Поле total должно быть числом"));
    }
    if (!Array.isArray(items) || items.length === 0) {
      return next(new BadRequestError("Поле items должно быть непустым массивом"));
    }
    if (!items.every((id) => typeof id === "string" && mongoose.isValidObjectId(id))) {
      return next(new BadRequestError("Некорректный id товара в items"));
    }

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