import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./service";


const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { event_id, tickets_booked } = req.body;


    if (
      !Number.isInteger(event_id) ||
      event_id <= 0 ||
      !Number.isInteger(tickets_booked) ||
      tickets_booked <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid event_id and tickets_booked are required",
      });
    }

   
    const attendeeId = req.user!.id;

    const result = await bookingService.createBooking(
      { event_id, tickets_booked },
      attendeeId
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};



const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.id;

    const result = await bookingService.getUserBookings(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};




const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }


    const userId = req.user!.id;

    const result = await bookingService.cancelBooking(
      bookingId,
      userId
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};