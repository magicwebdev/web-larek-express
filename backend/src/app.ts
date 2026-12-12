import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import productRouter from "./routes/products";
import orderRouter from "./routes/order";
import NotFoundError from "./errors/not-found-error";
import errorHandler from "./middlewares/error-handler";
import { errors } from "celebrate";

const { PORT = 3000, DB_ADDRESS = "mongodb://127.0.0.1:27017/weblarek" } =
  process.env;

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/product", productRouter);
app.use("/order", orderRouter);

app.use((_req, _res, next) => {
  next(new NotFoundError("Маршрут не найден"));
});
app.use(errors());
app.use(errorHandler);

const bootstrap = async () => {
  try {
    await mongoose.connect(DB_ADDRESS);
    console.log("connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("failed to connect to MongoDB", err);
    process.exit(1);
  }
};

bootstrap();
