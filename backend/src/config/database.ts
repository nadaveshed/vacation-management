import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { User } from "../entities/User";
import { VacationRequest } from "../entities/VacationRequest";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "password",
    database: process.env.DB_NAME || "vacation_management",
    synchronize: true, // Set to false in production
    logging: false,
    entities: [User, VacationRequest],
    migrations: [],
    subscribers: [],
});
