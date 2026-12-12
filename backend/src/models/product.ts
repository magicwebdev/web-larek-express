import mongoose from "mongoose";

export interface IImage {
  fileName: string;
  originalName: string;
}

export interface IProduct {
  title: string;
  image: IImage;
  category: string;
  description?: string;
  price: number | null;
}

const imageSchema = new mongoose.Schema<IImage>(
  {
    fileName: {
      type: String,
      required: [true, "Поле fileName обязательно"],
    },
    originalName: {
      type: String,
      required: [true, "Поле originalName обязательно"],
    },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema<IProduct>(
  {
    title: {
      type: String,
      required: [true, "Поле title обязательно"],
      unique: true,
      minlength: [2, "Минимальная длина поля title — 2 символа"],
      maxlength: [30, "Максимальная длина поля title — 30 символов"],
    },
    image: {
      type: imageSchema,
      required: [true, "Поле image обязательно"],
    },
    category: {
      type: String,
      required: [true, "Поле category обязательно"],
    },
    description: {
      type: String,
    },
    price: {
      type: Number,
      default: null,
    },
  },
  { versionKey: false },
);

export default mongoose.model<IProduct>("product", productSchema);