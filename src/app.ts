import express from "express";
import cors from "cors";
import authRouter from "./modules/auth/route";
import globalErrorHandler from './middleware/global.middleware';
import eventRouter from "./modules/event/route"
import  bookingRouter from "./modules/book/routes"
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to EventHive API",
  });
});

app.use("/api/v1/auth", authRouter);

app.use("/api/v1/events",eventRouter);

app.use("/api/v1/bookings", bookingRouter);

app.use(globalErrorHandler);
export default app;