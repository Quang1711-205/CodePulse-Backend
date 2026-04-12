import { Module }        from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course }        from './entities/course.entity';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Course], 'premium'),
    PaymentModule,   // re-export PaymentService để dùng getCourses()
  ],
})
export class CoursesModule {}