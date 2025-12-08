"use client";
import {
  Button,
  Card,
  Empty,
  Popconfirm,
  Select,
  Space,
  Table,
  TableProps,
} from "antd";
import React, { useEffect, useState } from "react";

import { DeleteTwoTone, ShoppingCartOutlined } from "@ant-design/icons";
import "./cart.scss";
import {
  getPayMethodAction,
  GetUserById,
  hanldeDeleteCartAction,
} from "@/utils/action";
import { changeCurrencyVnd } from "@/utils/helper";
import { sendRequest } from "@/utils/api";
import { useRouter } from "next/navigation";

import UpdateCart from "@/componemt/AdminComponents/CartConponemts/cart.update";
import { toast, ToastContainer } from "react-toastify";
import QR from "@/img/qr.jpg";
import Image from "next/image";
interface DataType {
  key: any;
  image: string;
  name: any;
  price: string;
  quantity: any;
  total: string;
}
interface CartItem {
  product: {
    _id: string;
    image: string;
    name: string;
    price: number;
  };
  quantity: number;
}

interface CartData {
  data: {
    user: string;
    items: CartItem[];
  };
}

interface IProps {
  cart: CartData;
}

const CartPage = (props: IProps) => {
  const { cart } = props;
  const router = useRouter();
  const [cartData, setCartData] = useState<CartData>(cart);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isOpenCreate, setIsOpenCreate] = useState<boolean>(false);
  const [isDataUpdate, setIsDataUpdate] = useState<any>(null);
  const [payMethod, setPayMethod] = useState<any>([]);
  const [selectedPayMethod, setSelectedPayMethod] = useState<any>(null);
  const [showAccountInfo, setShowAccountInfo] = useState(false);
  const userCart = Array.isArray(cart) ? cart[0] : cart;

  console.log(cart);

  // Lấy thông tin người dùng
  useEffect(() => {
    const fetchUserInfo = async () => {
      if (cartData?.data?.user) {
        const res = await GetUserById(cartData.data.user);
        if (res?.data) {
          setUserInfo(res.data);
        }
      }
    };
    fetchUserInfo();
  }, [cartData?.data?.user]);

  const fetchPayMethod = async () => {
    const res = await getPayMethodAction();
    const payMethodList = res?.data || [];
    if (res?.data) {
      setPayMethod(payMethodList);
    }
  };
  useEffect(() => {
    fetchPayMethod();
  }, []);
  const handleDeleteItem = async (userId: string, productId: string) => {
    try {
      await hanldeDeleteCartAction(userId, productId);
      setCartData((prevData) => {
        if (!prevData?.data?.items) return prevData;
        return {
          ...prevData,
          data: {
            ...prevData.data,
            items: prevData.data.items.filter(
              (item) => item.product._id !== productId
            ),
          },
        };
      });
      toast.success("Xoá sản phẩm trong giỏ hàng thành công");
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  const handleChange = (value: string) => {
    setSelectedPayMethod(value);
    if (value === "6860f35476636283981bfc98") {
      setShowAccountInfo(true);
    } else {
      setShowAccountInfo(false);
    }
  };

  const handleCheckout = async () => {
    try {
      const orderItems = dataSource.map((item: any) => ({
        product: String(item.key),
        quantity: item.quantity,
      }));

      if (orderItems.length === 0) {
        toast.error("Giỏ hàng trống!");
        return;
      }
      if (selectedPayMethod === null) {
        toast.error("Vui lòng chọn phương thức thanh toán!");
        return;
      }

      // 1. Tạo body đơn hàng
      const orderBody = {
        user: cartData.data.user,
        items: orderItems,
        method: selectedPayMethod,
      };

      // 2. Tìm tên của phương thức thanh toán đã chọn
      // payMethod là state bạn đã lấy từ getPayMethodAction()
      const selectedMethodObject = payMethod.find(
        (item: any) => item._id === selectedPayMethod
      );

      if (!selectedMethodObject) {
        toast.error("Phương thức thanh toán không hợp lệ!");
        return;
      }

      // Lấy tên phương thức, chuyển sang chữ thường để dễ so sánh
      const methodName = selectedMethodObject.method.toLowerCase();

      // 3. Quyết định luồng dựa trên tên
      if (methodName.includes("vnpay")) {
        // --- LUỒNG THANH TOÁN ONLINE VNPAY ---

        toast.info("Đang chuyển đến cổng thanh toán VNPay...");

        // Gọi API /create-vnpay
        const res = await sendRequest<IBackendRes<any>>({
          url: `${process.env.NEXT_PUBLIC_BE_URL}/order/create-vnpay`,
          method: "POST",
          body: orderBody,
        });
        console.log("Phản hồi từ backend:", res);

        // Nhờ Bước 1, response của chúng ta sẽ có res.data.paymentUrl
        if (res?.data?.data?.paymentUrl) {
          // Tự động chuyển hướng người dùng đến cổng VNPay
          window.location.href = res.data.data.paymentUrl;
        } else {
          toast.error(res?.message || "Tạo thanh toán VNPay thất bại!");
        }
      } else {
        // --- LUỒNG THANH TOÁN OFFLINE (COD / Chuyển khoản ngân hàng) ---
        // Đây là code cũ của bạn, đã sửa lỗi statusCode 201 -> 200

        const res = await sendRequest<IBackendRes<any>>({
          url: `${process.env.NEXT_PUBLIC_BE_URL}/order`,
          method: "POST",
          body: orderBody,
        });

        if (res?.statusCode === 201) {
          for (const item of dataSource) {
            await handleDeleteItem(cartData.data.user, String(item?.key));
          }
          toast.success("Đặt hàng thành công!");
          router.push("/order");
        } else {
          toast.error(res?.message || "Có lỗi xảy ra khi đặt hàng!");
        }
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi thanh toán!");
    }
  };

  const columns: TableProps<DataType>["columns"] = [
    {
      title: " Ảnh",
      dataIndex: "image",
      align: "center",
      render: (image: string) => (
        <img
          src={image}
          alt="Ảnh Sản Phẩm"
          height={100}
          width={100}
          style={{ objectFit: "contain" }}
        />
      ),
    },
    {
      title: "Sản Phẩm",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Đơn Giá",
      dataIndex: "price",
      key: "price",
    },
    {
      title: "Số Lượng",
      dataIndex: "quantity",
      key: "quantity",
      align: "center",
    },
    {
      title: "Tổng Tiền",
      dataIndex: "total",
      key: "total",
    },
    {
      title: "Action",
      key: "action",
      render: (text: any, record: any, index: any) => {
        return (
          <Popconfirm
            placement="leftTop"
            title={"Xác nhận xóa sản phẩm"}
            description={"Bạn có chắc chắn muốn xóa sản phẩm này không ?"}
            onConfirm={() => handleDeleteItem(cartData.data.user, record.key)}
            okText="Xác nhận"
            cancelText="Hủy"
          >
            <Space size="middle">
              <span style={{ cursor: "pointer" }}>
                <Button type="primary" danger>
                  Xóa
                </Button>
              </span>
            </Space>
          </Popconfirm>
        );
      },
    },
  ];

  const dataSource =
    cartData?.data?.items?.map((item: CartItem, index: number) => ({
      key: item.product._id || index,
      image: item.product.image,
      name: item.product.name,
      price: changeCurrencyVnd(item.product.price),
      quantity: item.quantity,
      total: changeCurrencyVnd(item.product.price * item.quantity),
    })) || [];

  const cartName = cartData?.data?.items.map((item: CartItem) => {
    return item.product.name;
  });

  const hanldeShopNow = () => {
    router.push("/shop")
  }
  return (
    <>
      <div className="cart-wrapper">
        <div className="cart-container">
          <div className="cart-header">
            <span className="cart-badge">Giỏ hàng của bạn</span>
            <h1>Giỏ Hàng</h1>
            <p>Kiểm tra sản phẩm và hoàn tất thanh toán chỉ với vài bước.</p>
          </div>
          <div className="cart-content">
            <div className="cart-main">
              <div className="cart-table-card">
                <Table<DataType>
                  columns={columns}
                  dataSource={dataSource}
                  pagination={false}
                  locale={{
                    emptyText: (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE} // Hoặc để mặc định nếu muốn ảnh lớn
                        description={
                          <span style={{ color: '#999' }}>
                            Giỏ hàng của bạn đang trống
                          </span>
                        }
                      >
                        {/* Nút bấm Mua sắm ngay */}
                        <Button 
                          type="primary" 
                          onClick={hanldeShopNow}
                          icon={<ShoppingCartOutlined />} // Thêm icon giỏ hàng nếu thích
                        >
                          Mua sắm ngay
                        </Button>
                      </Empty>
                    )
                  }}
                />
              </div>
              <div className="cart-secondary">
                <div className="cart-summary">
                  <div className="cart-summary_header">
                    <h2>Thông tin đơn hàng</h2>
                    <span className="cart-summary_count">
                      {cartData?.data?.items?.length || 0} sản phẩm
                    </span>
                  </div>
                  <div className="cart-product-info">
                    <h3>Sản phẩm trong giỏ</h3>
                    {cartData?.data?.items.map(
                      (item: CartItem, idx: number) => (
                        <div
                          key={item.product._id || idx}
                          className="cart-product-row"
                        >
                          <span className="cart-product-name">
                            {item.product.name}
                          </span>
                          <span className="cart-product-price">
                            {changeCurrencyVnd(item.product.price)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                  <div className="total-row">
                    <span className="label">Tổng tiền</span>
                    <span className="value">
                      {changeCurrencyVnd(
                        dataSource.reduce((total: number, item: any) => {
                          const price = parseInt(
                            item.total.replace(/[^0-9]/g, "")
                          );
                          return total + (isNaN(price) ? 0 : price);
                        }, 0)
                      )}
                    </span>
                  </div>
                  <div className="cart-payment-select">
                    <Select
                      placeholder="Chọn phương thức thanh toán"
                      style={{ width: "100%" }}
                      options={payMethod?.map((item: any) => ({
                        label: item.method,
                        value: item._id,
                      }))}
                      onChange={handleChange}
                    />
                  </div>
                  <button className="checkout-button" onClick={handleCheckout}>
                    THANH TOÁN
                  </button>
                  {showAccountInfo && (
                    <div className="account-info">
                      <h4>Thông tin tài khoản nhận thanh toán</h4>
                      <p>
                        <b>Số tài khoản:</b> 123456789
                        <br />
                        <b>Tên tài khoản:</b> Nguyễn Văn A
                      </p>
                      <Image
                        src={QR}
                        alt="QR chuyển khoản"
                        width={200}
                        height={200}
                        style={{
                          objectFit: "contain",
                          display: "block",
                          margin: "16px auto",
                        }}
                      />
                      <Button onClick={() => setShowAccountInfo(false)}>
                        Đóng
                      </Button>
                    </div>
                  )}
                </div>
                <div className="cart-address">
                  <Card
                    title="Địa Chỉ nhận hàng"
                    extra={
                      <Button
                        onClick={() => {
                          setIsOpenCreate(true);
                          setIsDataUpdate(userInfo);
                        }}
                      >
                        Cập nhập địa chỉ
                      </Button>
                    }
                    variant="borderless"
                  >
                    <h3>
                      Người nhận:{" "}
                      <span>{userInfo?.name || "Chưa cập nhật"}</span>
                    </h3>
                    <h3>
                      Địa chỉ:{" "}
                      <span>{userInfo?.address || "Chưa cập nhật"}</span>
                    </h3>
                    <h3>
                      Số điện thoại:{" "}
                      <span>{userInfo?.phone || "Chưa cập nhật"}</span>
                    </h3>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <UpdateCart
        isOpenCreate={isOpenCreate}
        setIsOpenCreate={setIsOpenCreate}
        dataUpdate={isDataUpdate}
        setDataUpdate={setIsDataUpdate}
      />
    </>
  );
};

export default CartPage;
