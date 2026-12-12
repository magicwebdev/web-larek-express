import { randomUUID } from "crypto";
import { Request, Response } from "express";
import mongoose from "mongoose";
import validator from "validator";
import Product from "../models/product";

const PAYMENT_METHODS = ["card", "online"];

const badRequest = (res: Response, message: string) =>
  res.status(400).send({ message });

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { payment, email, phone, address, total, items } = req.body;

    if (!PAYMENT_METHODS.includes(payment)) {
      return badRequest(res, "Поле payment должно быть card или online");
    }
    if (!isNonEmptyString(email) || !validator.isEmail(email)) {
      return badRequest(res, "Некорректный email");
    }
    if (!isNonEmptyString(phone)) {
      return badRequest(res, "Поле phone обязательно");
    }
    if (!isNonEmptyString(address)) {
      return badRequest(res, "Поле address обязательно");
    }
    if (typeof total !== "number" || !Number.isFinite(total)) {
      return badRequest(res, "Поле total должно быть числом");
    }
    if (!Array.isArray(items) || items.length === 0) {
      return badRequest(res, "Поле items должно быть непустым массивом");
    }
    if (!items.every((id) => typeof id === "string" && mongoose.isValidObjectId(id))) {
      return badRequest(res, "Некорректный id товара в items");
    }

    const products = await Product.find({ _id: { $in: items } });
    const productsById = new Map(products.map((p) => [p._id.toString(), p]));

    let sum = 0;
    for (const id of items) {
      const product = productsById.get(id);
      if (!product) {
        return badRequest(res, `Товар с id ${id} не найден`);
      }
      if (product.price === null) {
        return badRequest(res, `Товар с id ${id} не продаётся`);
      }
      sum += product.price;
    }

    if (sum !== total) {
      return badRequest(res, "Неверная сумма заказа");
    }

    return res.send({ id: randomUUID(), total });
  } catch {
    return res.status(500).send({ message: "На сервере произошла ошибка" });
  }
};