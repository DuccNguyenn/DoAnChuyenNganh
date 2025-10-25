"use client";
import {
  handleCancleOrderAction,
  handleConfirmOrderAction,
  handleConfirmOrderItemAction,
} from "@/utils/action";
import {
  CheckOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Space,
  TableProps,
  Table,
  Input,
  Popconfirm,
  Select,
} from "antd";
import { useEffect, useState } from "react";
import { sendRequest } from "@/utils/api";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { title } from "process";
import React from "react";
import { toast } from "react-toastify";
import { changeCurrencyVnd } from "@/utils/helper";
import CheckOrder from "./check.order";
interface DataType {
  key: string;
  _id: string;
  productId: string;
  name: string;
  email: string;
  image: string;
  methodName: string;
  nameproduct: string;
  quantity: number;
  price: number;
  status: string;
  total: number;
}
interface OrderItem {
  product: {
    _id: string;
    image: string;
    name: string;
    price: number;
  };
  quantity: number;
  status: string;
}

interface User {
  _id: string;
  email: string;
  name: string;
}

interface MethodPay {
  _id: string;
  method: string;
}

interface OrderData {
  _id: string;
  user: User;
  method: MethodPay;
  items: OrderItem[];
}

interface IProps {
  orders: {
    statusCode: number;
    message: string;
    data: OrderData[];
  };
}

interface IBackendRes<T> {
  statusCode: number;
  message: string;
  data: T;
}

const OrderTable = (props: IProps) => {
  const { orders } = props;
  const { data: session } = useSession();
  const [isCheck, setIsCheck] = useState<boolean>(false)
  const [dataCheck, setDataCheck] = useState<any>(null)
  let dataSource: DataType[] = [];
  if (orders?.data && Array.isArray(orders.data)) {
    dataSource = orders.data.flatMap((order) => {
      return order.items.map((item) => ({
        key: `${order._id}-${item.product?._id}`,
        _id: order._id,
        productId: item.product?._id,
        name: order.user?.name,
        email: order.user?.email,
        image: item.product?.image,
        methodName: order.method?.method,
        nameproduct: item.product?.name,
        quantity: item.quantity,
        price: item.product?.price,
        status: item.status,
        total: (item.product?.price ?? 0) * item.quantity,
      }));
    });
  }
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [dataSourceState, setDataSourceState] =
    useState<DataType[]>(dataSource);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else if (statusFilter !== "all") {
        handleFilterByStatus();
      } else {
        setDataSourceState(dataSource);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, orders, statusFilter]);

  const handleFilterByStatus = async () => {
    if (statusFilter === "all") {
      setDataSourceState(dataSource);
      return;
    }

    setLoading(true);
    try {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/order/pending`,
        method: "GET",
        queryParams: {
          limit: 50,
        },
        headers: {
          Authorization: `Bearer ${session?.user?.access_token}`,
        },
      });

      // BE trả về nested data: res.data.data
      const orderData = res?.data?.data || res?.data || [];

      if (orderData.length > 0) {
        const filteredData = orderData.flatMap((order: any) => {
          // Chỉ lấy items có status "Đang chờ xét duyệt"
          return order.items
            .filter((item: any) => item.status === "Đang chờ xét duyệt")
            .map((item: any) => ({
              key: `${order._id}-${item.product}`,
              _id: order._id,
              name: order.user?.name || "N/A",
              email: order.user?.email || "N/A",
              image:
                order.products?.find((p: any) => p._id === item.product)
                  ?.image || "",
              methodName: order.method?.method || "N/A",
              nameproduct:
                order.products?.find((p: any) => p._id === item.product)
                  ?.name || "N/A",
              quantity: item.quantity,
              price:
                order.products?.find((p: any) => p._id === item.product)
                  ?.price || 0,
              status: item.status,
              total:
                (order.products?.find((p: any) => p._id === item.product)
                  ?.price || 0) * item.quantity,
            }));
        });
        setDataSourceState(filteredData);
      } else {
        setDataSourceState([]);
      }
    } catch (error) {
      console.error("Filter error:", error);
      setDataSourceState([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/order/search`,
        method: "GET",
        queryParams: {
          q: searchTerm.trim(),
          limit: 50,
        },
        headers: {
          Authorization: `Bearer ${session?.user?.access_token}`,
        },
      });

      const orderData = res?.data?.data || res?.data || [];

      if (orderData.length > 0) {
        const searchedData = orderData.flatMap((order: any) => {
          return order.items.map((item: any) => ({
            key: `${order._id}-${item.product}`,
            _id: order._id,
            name: order?.users?.name || "N/A",
            email: order.user?.email || "N/A",
            image:
              order.products?.find((p: any) => p._id === item.product)?.image ||
              "",
            methodName: order.method?.method || "N/A",
            nameproduct:
              order.products?.find((p: any) => p._id === item.product)?.name ||
              "N/A",
            quantity: item.quantity,
            price:
              order.products?.find((p: any) => p._id === item.product)?.price ||
              0,
            status: item.status,
            total:
              (order.products?.find((p: any) => p._id === item.product)
                ?.price || 0) * item.quantity,
          }));
        });
        setDataSourceState(searchedData);
      } else {
        setDataSourceState([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setDataSourceState([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDataSourceState(dataSource);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setSearchTerm(""); 
  };
  const handleDelete = async (_id: string) => {
    const res = await handleCancleOrderAction(_id);
    if (res) {
      toast.success("Xoá thành công");
      window.location.reload();
    } else {
      toast.error("Xoá thất bại");
    }
  };
  const handleConfirmItem = async (orderId : string, productId : string) => {
    try {
      const res = await handleConfirmOrderItemAction(orderId, productId)
      if(res) {
        toast.success('Xác nhận sản phẩm thành công');
      }
    } catch (error) {
      toast.error('Xác nhận thất bại');
    }
  }
  const columns: TableProps<DataType>["columns"] = [
    {
      title: "Mã Đơn Hàng",
      dataIndex: "_id",
      align: "center",
    },
    {
      title: "Tên Khách Hàng",
      dataIndex: "name",
      align: "center",
      hidden:true,

    },
    {
      title: "Email",
      dataIndex: "email",
      align: "center",
      hidden:true,
    },
    {
      title: "Ảnh Sản Phẩm",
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
      dataIndex: "nameproduct",
      align: "center",
    },
    {
      title: "Trạng Thái",
      dataIndex: "status",
      align: "center",
      render: (status: string) => (
        <span
          style={{
            color: status === "Đã xác nhận" ? "#52c41a" : "#faad14",
            fontWeight: "bold",
          }}
        >
          {status}
        </span>
      ),
    },
    {
      title: "Phương thức thanh toán",
      dataIndex: "methodName",
      align: "center",
      hidden:true,
    },
    {
      title: "Số Lượng",
      dataIndex: "quantity",
      align: "center",
    },

    {
      title: "Giá",
      dataIndex: "price",
      align: "center",
      render: (price: number) => `${changeCurrencyVnd(price)}`,
    },

    {
      title: "Tổng Tiền",
      dataIndex: "total",
      align: "center",
      render: (total: number) => `${changeCurrencyVnd(total)}`,
    },
    {
      title: "Action",
      align: "center",
      render: (text: any, record: any, index: any) => {
        return (
          <>
            <Space>
              {record.status === "Đang chờ xét duyệt" && (
                <CheckOutlined
                  style={{ color: "#52c41a", cursor: "pointer" }}
                  onClick={() =>
                    handleConfirmItem(record._id, record.productId)
                  }
                  title="Xác nhận sản phẩm này"
                />
              )}
              <EyeOutlined 
                twoToneColor="#f57800"
                style={{ cursor: "pointer", marginRight: "10px" }}
                onClick={() => {
                  setIsCheck(true);
                  setDataCheck(record);
                }}
              />
              <Popconfirm
                placement="leftTop"
                title={"Xác nhận xóa đơn hàng"}
                description={"Bạn có chắc chắn muốn xóa đơn hàng này ?"}
                onConfirm={async () => handleDelete(record._id)}
                okText="Xác nhận"
                cancelText="Hủy"
              >
                <span style={{ cursor: "pointer" }}>
                  <DeleteOutlined style={{ color: "#ff4d4f" }} />
                </span>
              </Popconfirm>
            </Space>
          </>
        );
      },
    },
  ];

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <span style={{fontSize:'25px', fontWeight:'500'}}>Quản lí đơn hàng</span>
      </div>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <Input
            placeholder="Tìm kiếm theo tên khách hàng, email, mã đơn hàng..."
            prefix={<SearchOutlined />}
            style={{ width: 350 }}
            value={searchTerm}
            onChange={handleSearchInputChange}
            onPressEnter={handleSearch}
            allowClear
          />
          <Select
            placeholder="Lọc theo trạng thái"
            style={{ width: 200 }}
            value={statusFilter}
            onChange={handleStatusFilterChange}
            options={[
              { value: "all", label: "Tất cả đơn hàng" },
              { value: "pending", label: "Đang chờ xét duyệt" },
            ]}
          />
          {(searchTerm || statusFilter !== "all") && (
            <Button onClick={handleClearSearch}>Xóa bộ lọc</Button>
          )}
        </Space>
        {(searchTerm || statusFilter !== "all") && (
          <div style={{ marginTop: 8, color: "#666" }}>
            {loading
              ? "Đang tìm kiếm..."
              : dataSourceState.length > 0
              ? `Tìm thấy ${dataSourceState.length} kết quả${
                  searchTerm ? ` cho "${searchTerm}"` : ""
                }${
                  statusFilter !== "all"
                    ? ` (${
                        statusFilter === "pending" ? "Đang chờ xét duyệt" : ""
                      })`
                    : ""
                }`
              : `Không tìm thấy kết quả nào${
                  searchTerm ? ` cho "${searchTerm}"` : ""
                }${
                  statusFilter !== "all"
                    ? ` (${
                        statusFilter === "pending" ? "Đang chờ xét duyệt" : ""
                      })`
                    : ""
                }`}
          </div>
        )}
      </div>
      <Table
        style={{ width: "100%", textAlign: "center" }}
        bordered
        dataSource={dataSourceState}
        columns={columns}
        rowKey="key"
        loading={loading}
      />
      <CheckOrder 
        isCheck = {isCheck}
        setIsCheck = {setIsCheck}
        dataCheck = {dataCheck}
        setDataCheck = {setDataCheck}
      />
    </>
  );
};

export default OrderTable;
