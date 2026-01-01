import { Module, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { UsersService } from './users.service';

@Global()
@Module({
  imports: [
    HttpModule,
  ],
  providers: [UsersService],
  exports: [UsersService],
  controllers: [],
})
export class UsersModule { }
