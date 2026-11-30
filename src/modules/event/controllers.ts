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



const getAllEvents: RequestHandler = async (req, res, next) => {
  try {
    const search = req.query.search as string | undefined;

    const result = await eventService.getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};





const getSingleEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    // Validate ID
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const result = await eventService.getSingleEvent(id);

    // Check event exists
    if (!result) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};