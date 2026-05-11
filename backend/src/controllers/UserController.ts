import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { User, UserRole } from "../entities/User";

export class UserController {
    static async getUsers(req: Request, res: Response) {
        try {
            const userRepository = AppDataSource.getRepository(User);
            const users = await userRepository.find();
            res.json(users);
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error });
        }
    }

    static async seedUsers(req: Request, res: Response) {
        try {
            const userRepository = AppDataSource.getRepository(User);
            
            // Check if users already exist
            const count = await userRepository.count();
            if (count > 0) {
                return res.status(400).json({ message: "Users already seeded" });
            }

            const requester = new User();
            requester.name = "John Doe";
            requester.role = UserRole.REQUESTER;

            const validator = new User();
            validator.name = "Jane Smith";
            validator.role = UserRole.VALIDATOR;

            await userRepository.save([requester, validator]);

            res.status(201).json({ message: "Users seeded successfully" });
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error });
        }
    }
}
