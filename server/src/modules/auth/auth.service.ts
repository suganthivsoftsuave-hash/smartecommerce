import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "./user.entity";
import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";
import { PasswordService } from "./password.service";
import { TokenService } from "./token.service";
import { UserRole } from "./enums/user-role.enum";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { UserDetail } from "./user-detail.entity";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(UserDetail)
    private readonly userDetailRepo: Repository<UserDetail>,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.userRepo.findOne({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new BadRequestException("Email already exists");
    }

    const totalUsers = await this.userRepo.count();
    const role = totalUsers === 0 ? UserRole.ADMIN : UserRole.USER;

    const user = this.userRepo.create({
      name: dto.name,
      email: dto.email.toLowerCase(),
      passwordHash: this.passwordService.hash(dto.password),
      role,
    });

    const savedUser = await this.userRepo.save(user);
    const accessToken = this.tokenService.sign({
      sub: savedUser.id,
      email: savedUser.email,
      role: savedUser.role,
    });

    return {
      user: this.toPublicUser(savedUser),
      accessToken,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const isValid = this.passwordService.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const accessToken = this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: this.toPublicUser(user),
      accessToken,
    };
  }

  private toPublicUser(user: User) {
    const apiBaseUrl = process.env.API_BASE_URL ?? "http://localhost:3000";
    const profileImageUrl = user.profileImage
      ? `${apiBaseUrl}${user.profileImage}`
      : null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
      profileImageUrl,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  async getProfile(userId: number) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    const detail = await this.userDetailRepo.findOneBy({ userId });
    return {
      ...this.toPublicUser(user),
      details: detail ?? null,
    };
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    if (dto.name !== undefined) {
      user.name = dto.name;
    }

    const saved = await this.userRepo.save(user);
    let detail = await this.userDetailRepo.findOneBy({ userId });
    if (!detail) {
      detail = this.userDetailRepo.create({ userId });
    }

    detail.phone = dto.phone ?? detail.phone;
    detail.addressLine1 = dto.addressLine1 ?? detail.addressLine1;
    detail.addressLine2 = dto.addressLine2 ?? detail.addressLine2;
    detail.city = dto.city ?? detail.city;
    detail.state = dto.state ?? detail.state;
    detail.country = dto.country ?? detail.country;
    detail.postalCode = dto.postalCode ?? detail.postalCode;

    const savedDetail = await this.userDetailRepo.save(detail);
    return {
      ...this.toPublicUser(saved),
      details: savedDetail,
    };
  }

  async updateProfileImage(userId: number, profileImagePath: string) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    user.profileImage = profileImagePath;
    const saved = await this.userRepo.save(user);
    const detail = await this.userDetailRepo.findOneBy({ userId });
    return {
      ...this.toPublicUser(saved),
      details: detail ?? null,
    };
  }
}
