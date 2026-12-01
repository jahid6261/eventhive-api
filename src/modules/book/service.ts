import { pool } from "../../config/db";
import type { ICreateBooking } from "./interface";

const createBooking = async (
  payload: ICreateBooking,
  attendeeId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [payload.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    
    if (event.organizer_id === attendeeId) {
      throw Object.assign(
        new Error("Organizer cannot book their own event"),
        { statusCode: 403 }
      );
    }

   
    if (new Date(event.date).getTime() <= Date.now()) {
      throw Object.assign(new Error("Event has already passed"), {
        statusCode: 400,
      });
    }

    
    if (event.available_seats < payload.tickets_booked) {
      throw Object.assign(
        new Error("Insufficient seats available"),
        { statusCode: 400 }
      );
    }

  
    const totalPrice =
      Number(event.price) * payload.tickets_booked;

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id]
    );

   
    const bookingResult = await client.query(
      `INSERT INTO bookings
       (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        payload.event_id,
        attendeeId,
        payload.tickets_booked,
        totalPrice,
        "confirmed",
      ]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};





const getUserBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
      bookings.id,
      json_build_object(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
      ) AS event,
      bookings.tickets_booked,
      bookings.total_price,
      bookings.status,
      bookings.created_at
    FROM bookings
    JOIN events ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at DESC`,
    [userId]
  );

  return result.rows;
};




const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

   
    const bookingResult = await client.query(
      `SELECT bookings.*, events.date AS event_date
       FROM bookings
       JOIN events ON bookings.event_id = events.id
       WHERE bookings.id = $1
       FOR UPDATE OF bookings, events`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw Object.assign(new Error("Booking not found"), {
        statusCode: 404,
      });
    }

    const booking = bookingResult.rows[0];

    
    if (booking.attendee_id !== userId) {
      throw Object.assign(
        new Error("You cannot cancel another user's booking"),
        { statusCode: 403 }
      );
    }

   
    if (booking.status === "cancelled") {
      throw Object.assign(
        new Error("Booking is already cancelled"),
        { statusCode: 409 }
      );
    }

 
    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw Object.assign(
        new Error("Cannot cancel booking after event has started"),
        { statusCode: 400 }
      );
    }


    const updateResult = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return updateResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};




export const bookingService = {
  createBooking,
   getUserBookings,
   cancelBooking ,
};