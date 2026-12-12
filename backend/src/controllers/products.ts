import { Request, Response } from "express";
import { Error as MongooseError } from "mongoose";
import Product from "../models/product";

export const getProducts = async (_req: Request, res: Response) => {
  try {
    const items = await Product.find({});
    res.send({ items, total: items.length });
  } catch {
    res.status(500).send({ message: "На сервере произошла ошибка" });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { title, image, category, description, price } = req.body;
    const product = await Product.create({
      title,
      image,
      category,
      description,
      price,
    });
    res.status(201).send(product);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError) {
      res.status(400).send({ message: err.message });
      return;
    }
    if (err instanceof Error && "code" in err && err.code === 11000) {
      res.status(409).send({ message: "Товар с таким названием уже существует" });
      return;
    }
    res.status(500).send({ message: "На сервере произошла ошибка" });
  }
};