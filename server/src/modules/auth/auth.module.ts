import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { User } from "./user.entity";
import { PasswordService } from "./password.service";
import { TokenService } from "./token.service";
import { UserDetail } from "./user-detail.entity";

@Module({
  imports: [TypeOrmModule.forFeature([User, UserDetail])],
  controllers: [AuthController],
  providers: [AuthService, PasswordService, TokenService],
  exports: [TokenService],
})
export class AuthModule {}
