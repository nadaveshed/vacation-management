import { NextFunction, Request, Response } from 'express';
import { getRequestsQueryDto, submitVacationRequestDto, updateStatusDto } from '../dto/vacation.dto';
import { AppError } from '../middleware/error-handler';
import { vacationService } from '../services/vacation.service';

export const submitRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const dto = submitVacationRequestDto.parse(req.body);
        const request = await vacationService.submitRequest(dto);
        res.status(201).json(request);
    } catch (err) {
        next(err);
    }
};

export const getRequests = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const query = getRequestsQueryDto.parse(req.query);
        const requests = await vacationService.getRequests(query);
        res.json(requests);
    } catch (err) {
        next(err);
    }
};

export const updateStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = parseInt(String(req.params.id), 10);
        if (isNaN(id)) throw new AppError(400, 'Invalid request ID');

        const dto = updateStatusDto.parse(req.body);
        const request = await vacationService.updateStatus(id, dto);
        if (!request) throw new AppError(404, 'Request not found');

        res.json(request);
    } catch (err) {
        next(err);
    }
};
