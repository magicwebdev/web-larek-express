import { ErrorRequestHandler } from "express";
import { isCelebrateError } from "celebrate";

interface HttpError extends Error {
  statusCode?: number;
}

const errorHandler: ErrorRequestHandler = (
  err: HttpError,
  _req,
  res,
  _next,
) => {
  if (isCelebrateError(err)) {
    const message = [...err.details.values()]
      .map((detail) => detail.message)
      .join("; ");
    res.status(400).send({ message });
    return;
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 ? "На сервере произошла ошибка" : err.message;

  res.status(statusCode).send({ message });
};

export default errorHandler;
