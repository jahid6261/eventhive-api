import express from "express";
import cors from "cors";
import authRouter from "./modules/auth/route";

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

export default app;