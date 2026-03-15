import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Job } from '../jobs/job.entity';

export enum ApplicationStatus {
  Pending = 'pending',
  Shortlisted = 'shortlisted',
  Rejected = 'rejected',
}

@Entity('applications')
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Job, (job) => job.applications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'job_id' })
  job!: Job;

  @Column({ name: 'job_id' })
  jobId!: string;

  @Column()
  name!: string;

  @Column()
  email!: string;

  @Column()
  phone!: string;

  @Column({ nullable: true })
  cvPath!: string;

  @Column({ type: 'float', nullable: true })
  expectedCtc!: number | null;

  @Column({ type: 'varchar', length: 20, default: ApplicationStatus.Pending })
  status!: ApplicationStatus;

  @CreateDateColumn()
  createdAt!: Date;
}
