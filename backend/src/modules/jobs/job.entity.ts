import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../users/user.entity';
import { Application } from '../applications/application.entity';

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column('text')
  description!: string;

  @Column('simple-array')
  skills!: string[];

  @Column({ type: 'float', nullable: true })
  offeredCtc!: number | null;

  @Column()
  location!: string;

  @Column({ unique: true })
  shareToken!: string;

  @ManyToOne(() => User, (user) => user.jobs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employer_id' })
  employer!: User;

  @Column({ name: 'employer_id' })
  employerId!: string;

  @OneToMany(() => Application, (app) => app.job)
  applications!: Application[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  generateShareToken(): void {
    this.shareToken = uuidv4();
  }
}
