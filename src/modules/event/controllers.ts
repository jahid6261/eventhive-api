import type { RequestHandler } from "express";
import { eventService } from "./service";
import type {Request,  Response,NextFunction,} from "express";

  

  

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



const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required",
      });
    }

    const invalidFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid update fields",
      });
    }

    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
    } = body;

    if (
      (title !== undefined &&
        (typeof title !== "string" || !title.trim())) ||
      (description !== undefined &&
        (typeof description !== "string" || !description.trim())) ||
      (category !== undefined &&
        (typeof category !== "string" || !category.trim())) ||
      (location !== undefined &&
        (typeof location !== "string" || !location.trim())) ||
      (date !== undefined &&
        (typeof date !== "string" ||
          !Number.isFinite(Date.parse(date)))) ||
      (total_seats !== undefined &&
        (!Number.isInteger(total_seats) || total_seats <= 0)) ||
      (price !== undefined &&
        (typeof price !== "number" ||
          !Number.isFinite(price) ||
          price < 0))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid field values",
      });
    }

    const organizerId = req.user!.id;

    const result = await eventService.updateEvent(
      eventId,
      organizerId,
      body
    );

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const eventId = Number(req.params.id);

 
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const organizerId = req.user!.id;

    const result = await eventService.deleteEvent(
      eventId,
      organizerId
    );

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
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
  updateEvent,
  deleteEvent,
};