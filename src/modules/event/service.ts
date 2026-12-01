import { pool } from "../../config/db";
import type { IEvent } from "./interface";

const createEvent = async (
  payload: IEvent,
  organizerId: number
) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0];
};



const getAllEvents = async (search?: string) => {
  let query = `
    SELECT *
    FROM events
  `;

  const values: string[] = [];

  if (search) {
    query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;

    values.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};




const getSingleEvent = async (id: number) => {
  const result = await pool.query(
    `SELECT 
      events.*,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer
    FROM events
    JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1`,
    [id]
  );

  return result.rows[0];
};




const updateEvent = async (
  eventId: number,
  organizerId: number,
  payload: {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    price?: number;
  }
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Check event and owner
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== organizerId) {
      throw Object.assign(new Error("You are not the owner of this event"), {
        statusCode: 403,
      });
    }

    // 2. Check confirmed tickets if total_seats is updated
    let availableSeats = event.available_seats;

    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId]
      );

      const sold = Number(soldResult.rows[0].sold);

      if (payload.total_seats < sold) {
        throw Object.assign(
          new Error("Total seats cannot be less than confirmed tickets sold"),
          { statusCode: 400 }
        );
      }

      availableSeats = payload.total_seats - sold;
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;

    const values: unknown[] = [];
    const setParts: string[] = [];

    for (const field of allowedFields) {
      if (payload[field] !== undefined) {
        values.push(payload[field]);
        setParts.push(`${field} = $${values.length}`);
      }
    }

    if (setParts.length === 0) {
      throw Object.assign(new Error("At least one field is required"), {
        statusCode: 400,
      });
    }

    if (payload.total_seats !== undefined) {
      values.push(availableSeats);
      setParts.push(`available_seats = $${values.length}`);
    }

    values.push(new Date());
    setParts.push(`updated_at = $${values.length}`);

    values.push(eventId);

    const updateQuery = `
      UPDATE events
      SET ${setParts.join(", ")}
      WHERE id = $${values.length}
      RETURNING *
    `;

    const result = await client.query(updateQuery, values);

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};




const deleteEvent = async (
  eventId: number,
  organizerId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

   
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    // 2. Check event owner
    if (event.organizer_id !== organizerId) {
      throw Object.assign(
        new Error("You are not the owner of this event"),
        { statusCode: 403 }
      );
    }

  
    const bookingResult = await client.query(
      `SELECT COUNT(*) AS total
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'`,
      [eventId]
    );

    if (Number(bookingResult.rows[0].total) > 0) {
      throw Object.assign(
        new Error("Cannot delete event with confirmed bookings"),
        { statusCode: 400 }
      );
    }

  
    await client.query(
      "DELETE FROM events WHERE id = $1",
      [eventId]
    );

    await client.query("COMMIT");

    return null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};



export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};