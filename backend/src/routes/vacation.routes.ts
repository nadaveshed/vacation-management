import { Router } from 'express';
import { getRequests, submitRequest, updateStatus } from '../controllers/vacation.controller';

const router = Router();

router.get('/', getRequests);
router.post('/', submitRequest);
router.patch('/:id', updateStatus);

export default router;
