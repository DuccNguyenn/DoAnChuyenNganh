"use client";
import { Button, Modal, Popconfirm, Space, Table, TableProps, Tag } from "antd";
import React, { useMemo, useState } from "react";
import "./order.scss";
import { handleCancleOrderAction } from "@/utils/action";
import { changeCurrencyVnd } from "@/utils/helper";
import { toast } from "react-toastify";
interface DataType {
  key: string;
  image: string;
  name: string;
  price: string;
  quantity: number;
  status: string;
  total: string;
  orderId: string;
  createdAt?: string;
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

interface OrderData {
  _id: string;
  user: User;
  items: OrderItem[];
  createdAt?: string;
}

interface IProps {
  orders: {
    statusCode: number;
    message: string;
    data: OrderData[];
  };
}
const OrderPage = (props: IProps) => {
  const { orders } = props;
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null);

  const orderList = useMemo(() => orders?.data || [], [orders?.data]);
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Chưa cập nhật";
    const date = new Date(dateString);
    return date.toLocaleString("vi-VN");
  };
  const openDetailModal = (orderId: string) => {
    const detail = orderList.find((order) => order._id === orderId);
    if (detail) {
      setSelectedOrder(detail);
      setIsDetailVisible(true);
    }
  };
  const closeDetailModal = () => {
    setIsDetailVisible(false);
    setSelectedOrder(null);
  };
  const cancleOrder = async (id: any) => {
    const res = await handleCancleOrderAction(id);
    if (res) {
      toast.success("Huỷ đơn hàng thành công");
    } else {
      toast.error("Huỷ đơn hàng thất bại");
    }
  };
  const columns: TableProps<DataType>["columns"] = [
    {
      title: "Mã Đơn",
      dataIndex: "orderId",
      key: "orderId",
      align: "center",
      render: (value: string) => <span className="order-code">{value}</span>,
    },
    {
      title: "Ngày đặt",
      dataIndex: "createdAt",
      key: "createdAt",
      align: "center",
      render: (value: string | undefined) => <span>{formatDate(value)}</span>,
    },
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
      align: "center",
    },
    {
      title: "Đơn Giá",
      dataIndex: "price",
      key: "price",
      align: "center",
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
      align: "center",
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center",
      render: (text: any, record: any, index: any) => {
        return (
          <Space size="middle">
            <Button
              type="primary"
              onClick={() => openDetailModal(record.orderId)}
            >
              Xem đơn
            </Button>
            <Popconfirm
              placement="leftTop"
              onConfirm={() => cancleOrder(record._id)}
              title={"Xác nhận hủy đơn hàng ?"}
              description={"Bạn có chắc chắn muốn đơn hàng này không ?"}
              okText="Xác nhận"
              cancelText="Hủy"
            >
              <Button type="primary" danger>
                Huỷ
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];
  const dataSource: DataType[] = useMemo(() => {
    return orderList.flatMap((order) =>
      order.items.map((item) => ({
        key: `${order._id}-${item.product._id}`,
        _id: order._id,
        orderId: order._id,
        createdAt: order.createdAt,
        image: item.product.image,
        name: item.product.name,
        quantity: item.quantity,
        price: changeCurrencyVnd(item.product.price),
        status: item.status,
        total: changeCurrencyVnd(item.product.price * item.quantity),
      }))
    );
  }, [orderList]);
  return (
    <>
      <div className="order-wrapper">
        <div className="order-container">
          <div className="order-header">
            <span className="order-badge">Đơn hàng của bạn</span>
            <h1>Đơn Hàng</h1>
            <p>Theo dõi trạng thái và chi tiết những lần đặt hàng gần đây.</p>
          </div>
          <div className="order-table-card">
            <Table<DataType>
              columns={columns}
              dataSource={dataSource}
              pagination={{ pageSize: 6 }}
            />
          </div>
        </div>
      </div>
      <Modal
        open={isDetailVisible}
        title="Chi tiết đơn hàng"
        onCancel={closeDetailModal}
        onOk={closeDetailModal}
        okText="Đóng"
        cancelButtonProps={{ style: { display: "none" } }}
        width={720}
        className="order-detail-modal"
      >
        {selectedOrder && (
          <div className="order-detail">
            <div className="order-detail_meta">
              <div>
                <span>Mã đơn</span>
                <strong>{selectedOrder._id}</strong>
              </div>
              <div>
                <span>Ngày đặt</span>
                <strong>{formatDate(selectedOrder.createdAt)}</strong>
              </div>
              <div>
                <span>Phương thức</span>
                <strong>{selectedOrder?.pay?.method || "Chưa cập nhật"}</strong>
              </div>
            </div>
            <div className="order-detail_items">
              {selectedOrder.items.map((item) => (
                <div
                  className="order-detail_item"
                  key={`${selectedOrder._id}-${item.product._id}`}
                >
                  <div className="order-detail_item-info">
                    <img src={item.product.image} alt={item.product.name} />
                    <div>
                      <h4>{item.product.name}</h4>
                      <p>Số lượng: {item.quantity}</p>
                    </div>
                  </div>
                  <div className="order-detail_item-meta">
                    <Tag
                      color={item.status === "Đã xác nhận" ? "green" : "gold"}
                    >
                      {item.status}
                    </Tag>
                    <span>{changeCurrencyVnd(item.product.price)}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="order-detail_total">
              <span>Tổng tiền</span>
              <strong>
                {changeCurrencyVnd(
                  selectedOrder.items.reduce((sum, item) => {
                    return sum + item.product.price * item.quantity;
                  }, 0)
                )}
              </strong>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default OrderPage;
