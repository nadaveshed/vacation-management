import { NextFunction, Request, Response } from 'express';
import { createUserDto } from '../dto/user.dto';
import { userService } from '../services/user.service';

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const dto = createUserDto.parse(req.body);
        const user = await userService.createUser(dto);
        res.status(201).json(user);
    } catch (err) {
        next(err);
    }
};

export const getUsers = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await userService.getUsers();
        res.json(users);
    } catch (err) {
        next(err);
    }
};

export const seedUsers = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await userService.seedUsers();
        if (!result) {
            res.status(400).json({ message: 'Users already seeded' });
            return;
        }
        res.status(201).json({ message: 'Users seeded successfully' });
    } catch (err) {
        next(err);
    }
};
