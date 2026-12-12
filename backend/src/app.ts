import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { errors } from "celebrate";
import { DB_ADDRESS, PORT } from "./config";
import router from "./routes";
import { errorLogger, requestLogger } from "./middlewares/logger";
import errorHandler from "./middlewares/error-handler";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(requestLogger);

app.use(router);

app.use(errorLogger);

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