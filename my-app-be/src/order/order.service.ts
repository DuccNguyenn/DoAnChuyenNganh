import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Order } from './schema/order.schema';
import { Model, Types } from 'mongoose';
import { Products } from 'src/products/schema/product.schema';
import { ProductCode, VnpLocale } from 'vnpay';
import { VnpayService } from '@khoimd/nestjs-vnpay';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name)
    private orderModel: Model<Order>,
    @InjectModel(Products.name)
    private productsModel: Model<Products>,
    private readonly vnpayService: VnpayService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const { user, method, items } = createOrderDto;
    for (const item of items) {
      const checkProduct = await this.productsModel.findById(item.product);
      if (!checkProduct) {
        throw new BadRequestException('Sản phẩm không tồn tại');
      }
      if (checkProduct.quantity < item.quantity) {
        throw new BadRequestException(
          `Sản phẩm ${checkProduct.name} chỉ còn ${checkProduct.quantity} sản phẩm`,
        );
      }
    }
    const order = await this.orderModel.create({
      user,
      method,
      items: items.map((item) => ({
        product: new Types.ObjectId(item.product),
        quantity: item.quantity,
        status: 'Đang chờ xét duyệt',
      })),
    });
    for (const item of items) {
      await this.productsModel.findByIdAndUpdate(item.product, {
        $inc: { quantity: -item.quantity }, // trừ số lượng tồn
      });
    }

    return this.orderModel
      .findById(order._id)
      .populate('items.product')
      .populate('user', 'name')
      .populate('method');
  }

  async findByUser(user: string) {
    const orders = await this.orderModel
      .find({ user })
      .populate('items.product')
      .populate('user', 'name')
      .populate('method');

    if (!orders || orders.length === 0) {
      throw new BadRequestException('Không tìm thấy đơn hàng');
    }

    return orders.map((order) => ({
      _id: order._id,
      // createdAt: order.createdAt,
      user: {
        _id: (order as any).user._id,
        name: (order as any).user.name,
      },
      pay: {
        _id: (order as any).method._id,
        method: (order as any).method.method,
      },
      items: (order as any).items.map((item: any) => ({
        product: {
          _id: item.product._id,
          image: item.product.image,
          name: item.product.name,
          price: item.product.price,
        },
        quantity: item.quantity,
        status: item.status,
      })),
    }));
  }

  async findAll() {
    const data = await this.orderModel
      .find()
      .populate('items.product')
      .populate('user')
      .populate('method');
    return data;
  }

  async update(updateOrderDto: UpdateOrderDto) {
    const { _id } = updateOrderDto;
    const order = await this.orderModel.findById(_id);

    if (!order) {
      throw new BadRequestException('Không tìm thấy đơn hàng');
    }

    const hasPendingItems = order.items.some(
      (item) => item.status === 'Đang chờ xét duyệt',
    );
    if (!hasPendingItems) {
      throw new BadRequestException(
        'Đơn hàng này đã được xác nhận hoặc không có sản phẩm nào cần xác nhận',
      );
    }

    const updatedOrder = await this.orderModel
      .findByIdAndUpdate(
        _id,
        {
          $set: {
            'items.$[elem].status': 'Đã xác nhận',
          },
        },
        {
          new: true,
          arrayFilters: [{ 'elem.status': 'Đang chờ xét duyệt' }],
        },
      )
      .populate('user')
      .populate('items.product')
      .populate('method');

    return { message: 'Cập nhập thành công', data: updatedOrder };
  }

  // Hàm confirm khi duyệ đơn hàng
  async confirmItem(orderId: string, productId: string) {
    const order = await this.orderModel.findById(orderId);
    if (!order) {
      throw new BadRequestException('Không tìm thấy đơn hàng');
    }
    const item = order.items.find(
      (item) => item.product.toString() === productId,
    );
    if (!item) {
      throw new BadRequestException('Không tìm thấy sản phẩm trong đơn hàng');
    }
    if (item.status === 'Đã xác nhận') {
      throw new BadRequestException('Sản phẩm này đã được xác nhận');
    }
    item.status = 'Đã xác nhận';
    await order.save();

    return { message: 'Xác nhận sản phẩm thành công', data: item };
  }

  async remove(id: string) {
    const order = await this.orderModel.findById(id);

    if (!order) {
      throw new BadRequestException('Không tìm thấy đơn hàng');
    }

    await this.orderModel.findByIdAndDelete(id);
    return { message: 'Xóa đơn hàng thành công' };
  }

  async searchOrder(search: string, limit: number = 10) {
    if (!search || search.trim() === '') {
      throw new BadRequestException('Vui lòng nhập đúng định dạng');
    }
    const trimmed = search.trim();
    const isObjectId =
      trimmed.length === 24 && /^[0-9a-fA-F]{24}$/.test(trimmed);
    const searchRegex = new RegExp(trimmed, 'i');
    const match = isObjectId
      ? { _id: new Types.ObjectId(trimmed) }
      : {
          $or: [
            { 'user.name': searchRegex },
            { 'products.name': searchRegex },
            { idString: searchRegex },
          ],
        };
    const orders = await this.orderModel.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'products',
        },
      },
      {
        $lookup: {
          from: 'pays', // hoặc 'methods' nếu bảng của bạn tên khác
          localField: 'method',
          foreignField: '_id',
          as: 'method',
        },
      },
      { $unwind: { path: '$method', preserveNullAndEmptyArrays: true } },
      {
        $set: {
          idString: { $toString: '$_id' },
        },
      },
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          user: { _id: '$user._id', name: '$user.name', email: '$user.email' },
          method: { _id: '$method._id', method: '$method.method' },
          items: 1,
          products: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    ]);
    return orders;
  }

  async filterPendingOrders(limit: number = 10) {
    const orders = await this.orderModel.aggregate([
      {
        $match: {
          'items.status': 'Đang chờ xét duyệt',
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'products',
        },
      },
      {
        $lookup: {
          from: 'pays',
          localField: 'method',
          foreignField: '_id',
          as: 'method',
        },
      },
      { $unwind: { path: '$method', preserveNullAndEmptyArrays: true } },
      {
        $set: {
          idString: { $toString: '$_id' },
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          user: { _id: '$user._id', name: '$user.name', email: '$user.email' },
          method: { _id: '$method._id', method: '$method.method' },
          items: 1,
          products: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    ]);
    return orders;
  }

  async getStatic() {
    // Lấy tổng đơn hàng đã được xác nhận
    const totalSoldOrder = await this.orderModel.aggregate([
      {
        $match: {
          'items.status': 'Đã xác nhận',
        },
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
        },
      },
    ]);
    // Lấy tổng doanh thu
    const totalRevenue = await this.orderModel.aggregate([
      {
        $match: {
          'items.status': 'Đã xác nhận',
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productsDetail',
        },
      },
      {
        $unwind: '$items',
      },
      {
        $unwind: '$productsDetail',
      },
      {
        $match: {
          $expr: { $eq: ['$items.product', '$productsDetail._id'] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: { $multiply: ['$items.quantity', '$productsDetail.price'] },
          },
        },
      },
    ]);
    // Lấy thống kê doanh thu theo chưa xác nhận
    const totalRevenuePending = await this.orderModel.aggregate([
      {
        $match: {
          'items.status': 'Đang chờ xét duyệt',
        },
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
        },
      },
    ]);
    return {
      totalSoldOrder: totalSoldOrder[0]?.count || 0,
      totalRevenue: totalRevenue[0]?.totalRevenue || 0,
      totalRevenuePending: totalRevenuePending[0]?.count || 0,
    };
  }
  async getStaticByMonth(year: number) {
    const monthlyStatic = await this.orderModel.aggregate([
      {
        $match: {
          'items.status': 'Đã xác nhận',
          createdAt: {
            $gte: new Date(`${year}-01-01`),
            $lt: new Date(`${year + 1}-01-01`),
          },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productsDetail',
        },
      },
      { $unwind: '$items' },
      {
        $unwind: { path: '$productsDetail', preserveNullAndEmptyArrays: true },
      },
      {
        $match: {
          $expr: { $eq: ['$items.product', '$productsDetail._id'] },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' },
          },
          totalRevenue: {
            $sum: { $multiply: ['$items.quantity', '$productsDetail.price'] },
          },
          totalOrder: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const result = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      totalRevenue: 0,
      totalOrder: 0,
    }));
    monthlyStatic.forEach((stat: any) => {
      const monthIndex = stat._id.month - 1;
      result[monthIndex] = {
        ...result[monthIndex],
        totalRevenue: stat.totalRevenue,
        totalOrder: stat.totalOrder,
      };
    });
    return result;
  }

  // order.service.ts
  // ...
  // order.service.ts
  async createOrderWithVNPay(dto: CreateOrderDto) {
    console.log('--- BẮT ĐẦU createOrderWithVNPay ---');
    console.log('Request DTO:', JSON.stringify(dto, null, 2));

    // 1. Tính tổng tiền
    let amount = 0;
    try {
      for (const item of dto.items) {
        const product = await this.productsModel.findById(item.product);
        if (!product) {
          console.error(`Lỗi: Không tìm thấy product với ID: ${item.product}`);
          throw new BadRequestException('Sản phẩm không tồn tại');
        }
        if (product.quantity < item.quantity) {
          console.error(`Lỗi: Sản phẩm ${product.name} không đủ số lượng.`);
          throw new BadRequestException(
            `Sản phẩm ${product.name} không đủ số lượng`,
          );
        }
        amount += product.price * item.quantity;
      }
      console.log(`Tính toán tổng tiền thành công: ${amount}`);
      if (amount === 0) {
        console.error('Lỗi: Tổng tiền bằng 0. Không thể tạo thanh toán.');
        throw new BadRequestException(
          'Giỏ hàng rỗng hoặc sản phẩm miễn phí, không thể thanh toán VNPAY',
        );
      }
    } catch (error) {
      console.error('Lỗi trong quá trình tính tổng tiền:', error.message);
      // Ném lỗi ra để controller bắt được
      throw error;
    }

    // 2. Lưu order vào DB
    let order;
    try {
      order = await this.orderModel.create({
        user: dto.user,
        method: dto.method,
        items: dto.items.map((i) => ({
          product: new Types.ObjectId(i.product),
          quantity: i.quantity,
          status: 'Đang chờ xét duyệt',
        })),
      });
      console.log(`Tạo order DB thành công, Order ID: ${order._id}`);
    } catch (error) {
      console.error('Lỗi khi tạo order trong DB:', error.message);
      throw new BadRequestException('Lỗi khi lưu đơn hàng');
    }

    // 3. Xử lý IP
    let ipAddr = dto.ipAddr;
    if (ipAddr === '::1' || ipAddr === '::ffff:127.0.0.1') {
      ipAddr = '127.0.0.1';
    }
    if (!ipAddr) {
      ipAddr = '127.0.0.1'; // Dùng 127.0.0.1 cho sandbox
    }
    // 4. Build URL thanh toán VNPay (PHẦN QUAN TRỌNG NHẤT)
    try {
      const vnpayParams = {
        vnp_Amount: amount, // 1. Nhân 100 theo chuẩn VNPAY
        vnp_TxnRef: `${order._id.toString()}_${new Date().getTime()}`, // 2. Thêm time để không bị lỗi trùng lặp mã GD
        vnp_IpAddr: ipAddr,
        vnp_OrderInfo: `Thanh toan don hang ${order._id}`,
        vnp_OrderType: 'other' as any,
        vnp_Locale: 'vn' as any,
        vnp_ReturnUrl: 'http://localhost:8080/order/vnpay_return', // 3. Sửa https thành http
      };

      // Dòng này là nơi có thể đang gây ra lỗi
      const paymentUrl = this.vnpayService.buildPaymentUrl(vnpayParams);
      console.log('✅ URL Thanh toán tạo ra:', paymentUrl);

      return { order, paymentUrl };
    } catch (error) {
      // Ném lỗi để frontend nhận được thông báo
      throw new BadRequestException(`Lỗi từ service VNPAY: ${error.message}`);
    }
  }
  // ...

  // Xử lý callback từ VNPay
  // Trong file order.service.ts

  async handleVNPayReturn(query: any) {
    const check = this.vnpayService.verifyReturnUrl(query);

    if (!check.isSuccess) {
      return { message: 'Xác thực thất bại', query };
    }

    // --- SỬA ĐOẠN NÀY ---
    // Lấy chuỗi thô từ VNPAY (Ví dụ: 6924..._17639...)
    const transactionRef = query['vnp_TxnRef'];

    // Cắt bỏ phần đuôi thời gian đi, chỉ lấy phần ID ở đầu
    const orderId = transactionRef.split('_')[0];
    // -------------------

    const rspCode = query['vnp_ResponseCode'];

    if (rspCode === '00') {
      // Bây giờ orderId đã sạch, findById sẽ chạy ngon lành
      const order = await this.orderModel.findById(orderId);

      if (!order) throw new BadRequestException('Không tìm thấy đơn hàng');

      // ... (Giữ nguyên logic cập nhật kho của bạn) ...
      for (const item of order.items) {
        await this.productsModel.findByIdAndUpdate(item.product, {
          $inc: { quantity: -item.quantity },
        });
        // item.status = 'Đã xác nhận'; // Logic cũ của bạn
      }

      // Update trạng thái đơn hàng (Tuỳ logic của bạn)
      await this.orderModel.findByIdAndUpdate(orderId, {
        'items.$[].status': 'Đã xác nhận', // Ví dụ update hết thành đã xác nhận
      });

      return { message: 'Thanh toán thành công', orderId };
    } else {
      // Trường hợp thất bại cũng phải dùng orderId đã cắt sạch
      await this.orderModel.findByIdAndUpdate(orderId, {
        'items.$[].status': 'Thanh toán thất bại',
      });
      return { message: 'Thanh toán thất bại', orderId };
    }
  }
}
