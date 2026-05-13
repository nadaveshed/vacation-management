import { Router, type Request, type Response, type NextFunction } from 'express';
import { createUser, getUsers, seedUsers } from '../controllers/user.controller';

const router = Router();

const devOnly = (_req: Request, res: Response, next: NextFunction) => {
    if (process.env.NODE_ENV === 'production') {
        res.status(403).json({ message: 'Not available in production' });
        return;
    }
    next();
};

router.get('/', getUsers);
router.post('/', createUser);
router.post('/seed', devOnly, seedUsers);

export default router;
