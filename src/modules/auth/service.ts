import { pool } from "../../config/db";
import { IUser, type IUserDB } from "./interface";
import { passwordHelpers } from "../../utils/password";
import { jwtHelpers } from "../../utils/jwt";

export const register = async (payload: IUser) => {
  const { name, email, role = "attendee", password } = payload;

  const hashedPassword = await passwordHelpers.hashPassword(password);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, role, password)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, role, hashedPassword]
    );

    return result.rows[0];

  } catch (error: any) {
    if (error.code === "23505") {
      throw new Error("Email already exists");
    }

    throw error;
  }
};


const login = async (email: string, password: string) => {
  const isUserExists = await pool.query<IUserDB>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  const user = isUserExists.rows[0];

  if (
    !user ||
    !(await passwordHelpers.compareHash(password, user.password))
  ) {
    throw new Error("Invalid email or password");
  }

  const token = jwtHelpers.generateToken({
    id: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  register,
  login,
};
