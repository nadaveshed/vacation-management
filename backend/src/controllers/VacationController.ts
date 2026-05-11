import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { VacationRequest, RequestStatus } from "../entities/VacationRequest";
import { User } from "../entities/User";

export class VacationController {
    static async submitRequest(req: Request, res: Response) {
        try {
            const { user_id, start_date, end_date, reason } = req.body;

            if (!user_id || !start_date || !end_date) {
                return res.status(400).json({ message: "Missing required fields" });
            }

            const vacationRepository = AppDataSource.getRepository(VacationRequest);
            const request = new VacationRequest();
            request.user_id = user_id;
            request.start_date = start_date;
            request.end_date = end_date;
            request.reason = reason;

            await vacationRepository.save(request);

            res.status(201).json({ message: "Request submitted successfully", request });
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error });
        }
    }

    static async getRequests(req: Request, res: Response) {
        try {
            const { user_id, status } = req.query;
            const vacationRepository = AppDataSource.getRepository(VacationRequest);

            let query = vacationRepository.createQueryBuilder("request")
                .leftJoinAndSelect("request.user", "user");

            if (user_id) {
                query = query.andWhere("request.user_id = :user_id", { user_id });
            }

            if (status) {
                query = query.andWhere("request.status = :status", { status });
            }

            const requests = await query.getMany();
            res.json(requests);
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error });
        }
    }

    static async updateStatus(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { status, comments } = req.body;

            if (!status) {
                return res.status(400).json({ message: "Status is required" });
            }

            if (status === RequestStatus.REJECTED && !comments) {
                return res.status(400).json({ message: "Comments are required when rejecting a request" });
            }

            const vacationRepository = AppDataSource.getRepository(VacationRequest);
            const request = await vacationRepository.findOneBy({ id: parseInt(id) });

            if (!request) {
                return res.status(404).json({ message: "Request not found" });
            }

            request.status = status;
            if (comments) {
                request.comments = comments;
            }

            await vacationRepository.save(request);

            res.json({ message: `Request ${status.toLowerCase()} successfully`, request });
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error });
        }
    }
}
