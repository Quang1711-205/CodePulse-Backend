import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
// import { MentalHealthAlert } from './mental-health-alert.entity';
import { MentalHealthAlert } from './Mentals-healths-alert.entity';

export enum InterventionType {
  BREAK_REMINDER = 'break_reminder',
  STRESS_RELIEF = 'stress_relief',
  FOCUS_TECHNIQUE = 'focus_technique',
  SEEK_HELP = 'seek_help',
  SCHEDULE_ADJUSTMENT = 'schedule_adjustment',
  RESOURCE_SUGGESTION = 'resource_suggestion',
  ENCOURAGEMENT = 'encouragement',
  PROFESSIONAL_REFERRAL = 'professional_referral',
}

export enum InterventionStatus {
  SENT = 'sent',
  VIEWED = 'viewed',
  ENGAGED = 'engaged',
  COMPLETED = 'completed',
  IGNORED = 'ignored',
}

@Entity('intervention_logs')
@Index(['userId', 'createdAt'])
@Index(['interventionType', 'status'])
export class InterventionLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  userId: string;

  @Column({
    name: 'alert_id',
    type: 'varchar',
    length: 36,
    nullable: true,
  })
  alertId: string | null;

  @Column({
    name: 'intervention_type',
    type: 'enum',
    enum: InterventionType,
  })
  interventionType: InterventionType;

  @Column({
    type: 'enum',
    enum: InterventionStatus,
    default: InterventionStatus.SENT,
  })
  status: InterventionStatus;

  @Column({
    type: 'varchar',
    length: 500,
  })
  message: string;

  @Column({
    type: 'json',
    nullable: true,
    comment: 'Suggested actions/resources',
  })
  content: {
    title?: string;
    description?: string;
    actions?: string[];
    resources?: Array<{
      type: string;
      url: string;
      title: string;
    }>;
    [key: string]: any;
  } | null;

  @Column({
    name: 'delivery_channel',
    type: 'varchar',
    length: 50,
    comment: 'in-app, email, push, sms',
  })
  deliveryChannel: string;

  @Column({
    name: 'viewed_at',
    type: 'timestamp',
    nullable: true,
  })
  viewedAt: Date | null;

  @Column({
    name: 'engaged_at',
    type: 'timestamp',
    nullable: true,
    comment: 'User clicked/interacted',
  })
  engagedAt: Date | null;

  @Column({
    name: 'completed_at',
    type: 'timestamp',
    nullable: true,
    comment: 'User completed suggested action',
  })
  completedAt: Date | null;

  @Column({
    name: 'effectiveness_rating',
    type: 'tinyint',
    unsigned: true,
    nullable: true,
    comment: '1-5, user feedback',
  })
  effectivenessRating: number | null;

  @Column({
    name: 'user_feedback',
    type: 'text',
    nullable: true,
  })
  userFeedback: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => MentalHealthAlert, { nullable: true })
  @JoinColumn({ name: 'alert_id' })
  alert: MentalHealthAlert | null;
}