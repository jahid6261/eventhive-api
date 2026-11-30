import type { RequestHandler } from "express";
import { eventService } from "./service";

const createEvent: RequestHandler = async (req, res, next) => {
  try {
    const organizerId = req.user!.id;

    const result = await eventService.createEvent(
      req.body,
      organizerId
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
};