

export interface IUser {
  id?: number;
  name: string;
  email: string;
  role?: "attendee" | "organizer";
  password: string;
}

export interface IUserDB {
  id: number;
  name: string;
  email: string;
  role: "attendee" | "organizer";
  password: string;
}

export interface ILogin{
  email:string;
  password:string
}


export interface IJwtPayload{
  id:number;
  role:"attendee"| "organizer";
}