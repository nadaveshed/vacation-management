import "reflect-metadata";
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { AppDataSource } from "./config/database";
import vacationRoutes from "./routes/vacationRoutes";
import userRoutes from "./routes/userRoutes";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/api/vacations", vacationRoutes);
app.use("/api/users", userRoutes);

app.get('/', (req, res) => {
  res.send('Vacation Management API');
});

AppDataSource.initialize()
    .then(() => {
        console.log("Database connected");
        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    })
    .catch((error) => console.log("Error during Data Source initialization", error));
