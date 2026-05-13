import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { VacationRequest } from "./VacationRequest";

export enum UserRole {
    REQUESTER = "Requester",
    VALIDATOR = "Validator"
}

@Entity("users")
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    name!: string;

    @Column({
        type: "varchar",
        default: UserRole.REQUESTER
    })
    role!: UserRole;

    @OneToMany(() => VacationRequest, (request) => request.user)
    requests!: VacationRequest[];
}
