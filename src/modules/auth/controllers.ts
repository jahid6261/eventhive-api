
import type { RequestHandler } from "express";
import { register as registerUser, authService } from './service';

const register: RequestHandler = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });

  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Email already exists") {
      res.status(409).json({
        success: false,
        message: "Email already registered",
      });
      return;
    }

    next(error);
  }
};


const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "Invalid email or password"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    next(error);
  }
};

export const authController = { register,login };
