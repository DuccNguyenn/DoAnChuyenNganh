/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { hashPasswordHelper } from 'src/helpers/utils';
import aqp from 'api-query-params';
import mongoose from 'mongoose';
import {
  ChangePassAuthDto,
  CodeAuthDto,
  CreateAuthDto,
} from 'src/auths/dto/create-auth.dto';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private userModal: Model<User>,
    private readonly mailerService: MailerService,
  ) {}

  isEmailExist = async (email: string) => {
    const user = await this.userModal.exists({ email });
    if (user) return true;
    return false;
  };
  async create(createUserDto: CreateUserDto) {
    const { name, email, password } = createUserDto;

    const emailExist = await this.isEmailExist(email);
    if (emailExist) {
      throw new BadRequestException('Email đã tồn tại');
    }
    const hashPassword = await hashPasswordHelper(createUserDto.password);
    const user = await this.userModal.create({
      name,
      email,
      password: hashPassword,
    });
    return {
      _id: user._id,
    };
  }

  async findAll(query: string, current: number, pageSize: number) {
    const { filter, sort, limit } = aqp(query);

    if (filter.current) delete filter.current;
    if (filter.pageSize) delete filter.pageSize;

    if (!current) current = 1;
    if (!pageSize) pageSize = 10;

    const totalItems = (await this.userModal.find(filter)).length;
    const totalPage = Math.ceil(totalItems / pageSize);
    const skip = (current - 1) * pageSize;

    const result = await this.userModal
      .find(filter)
      .limit(limit)
      .skip(skip)
      .select('-password')
      .sort(sort as any);
    return {
      meta: {
        current: current,
        pageSize: pageSize,
        total: totalItems,
        page: totalPage,
      },
      result,
    };
  }

  async findOne(id: string) {
    const user = await this.userModal.findById(id).select('-password');
    if (!user) {
      throw new BadRequestException('Không tìm thấy người dùng');
    }
    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      address: user.address,
      phone: user.phone,
    };
  }

  async update(updateUserDto: UpdateUserDto) {
    return await this.userModal.updateOne(
      { _id: updateUserDto._id },
      { ...updateUserDto },
    );
  }

  async findbyEmail(email: string) {
    return await this.userModal.findOne({ email });
  }

  async remove(_id: string) {
    //check id
    if (mongoose.isValidObjectId(_id)) {
      //delete
      return await this.userModal.deleteOne({ _id });
    } else {
      throw new BadRequestException('Id không đúng định dạng mongodb');
    }
  }

  async handleRegister(registerDto: CreateAuthDto) {
    const { name, email, password } = registerDto;

    const emailExist = await this.isEmailExist(email);
    if (emailExist) {
      throw new BadRequestException('Email đã tồn tại');
    }

    const hashPassword = await hashPasswordHelper(registerDto.password);
    const codeId = uuidv4();
    const user = await this.userModal.create({
      name,
      email,
      password: hashPassword,
      isActive: false,
      codeId: codeId,
      codeExpired: dayjs().add(5, 'minute'),
    });

    //send email
    this.mailerService.sendMail({
      to: user.email, // list of receivers
      subject: 'Activate Your Account ✔', // Subject line
      template: 'register.hbs',
      context: {
        name: user?.name ?? user.email,
        activationCode: codeId,
      },
    });

    // trả về phản hồi
    return {
      _id: user._id,
    };
  }

  async handleActive(data: CodeAuthDto) {
    const user = await this.userModal.findOne({
      _id: data._id,
      codeId: data.code,
    });
    if (!user) {
      throw new BadRequestException(
        'Mã xác thực không chính xác hoặc đã hết hạn',
      );
    }
    const isBeforeCheck = dayjs().isBefore(user.codeExpired);

    if (isBeforeCheck) {
      await this.userModal.updateOne({ _id: data._id }, { isActive: true });
      return { isBeforeCheck };
    } else {
      throw new BadRequestException('Mã xác thực đã hết hạn');
    }
  }
  async handleRetyPass(email: string) {
    const user = await this.userModal.findOne({ email });
    if (!user) {
      throw new BadRequestException('Email không tồn tại');
    }
    const codeId = uuidv4();
    await user.updateOne({
      codeId: codeId,
      codeExpired: dayjs().add(5, 'minute'),
    });

    this.mailerService.sendMail({
      to: user.email, // list of receivers
      subject: 'Reset Password ✔', // Subject line
      template: 'register.hbs',
      context: {
        name: user?.name ?? user.email,
        activationCode: codeId,
      },
    });
    return {
      _id: user._id,
      email: user.email,
    };
  }

  async handleChangePass(data: ChangePassAuthDto) {
    if (data.password !== data.confirmPassword) {
      throw new BadRequestException('Mật khẩu không khớp');
    }
    const user = await this.userModal.findOne({
      email: data.email,
    });
    if (!user) {
      throw new BadRequestException('Email không tồn tại');
    }
    const isBeforeCheck = dayjs().isBefore(user.codeExpired);

    if (isBeforeCheck) {
      const newPass = await hashPasswordHelper(data.password);
      await user.updateOne({ password: newPass });
      return { isBeforeCheck };
    } else {
      throw new BadRequestException('Mã xác thực đã hết hạn');
    }
  }

  async searchUsers(searchTerm: string, limit: number = 10) {
    if (!searchTerm || searchTerm.trim() === '') {
      throw new BadRequestException('Vui lòng nhập đúng định dạng')
    }

    const searchRegex = { $regex: searchTerm.trim(), $options: 'i' };

    const users = await this.userModal
      .find({
        $or: [{ name: searchRegex }, { email: searchRegex }],
      })
      .select('_id name email phone address')
      .limit(limit)
      .sort({ name: 1 });

    return users.map((user) => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
    }));
  }
}
