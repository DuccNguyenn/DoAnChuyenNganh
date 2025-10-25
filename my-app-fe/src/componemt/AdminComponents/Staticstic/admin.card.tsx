"use client";
import { getStaticsticByMonthAction, getStatisticAction } from "@/utils/action";
import { changeCurrencyVnd } from "@/utils/helper";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Row,
  Table,
  TableColumnsType,
  TableProps,
} from "antd";
import { useEffect, useState } from "react";
import "./staticstic.scss";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import * as XLSX from "xlsx";

interface DataType {
  key: string;
  _id: string;
  name: string;
  paymentMethod: string;
  category: string;
  status: string;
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
  info: {
    statusCode: number;
    message: string;
    data: OrderData[];
  };
}
interface MonthlyStat {
  month: number;
  totalRevenue: number;
  totalOrder: number;
}

const AdminCard = (props: IProps) => {
  const { info } = props;
  const [statistics, setStatistics] = useState({
    totalRevenue: 0,
    totalSoldOrder: 0,
    totalRevenuePending: 0,
  });
  const [dataM, setDataM] = useState<MonthlyStat[]>([]);
  useEffect(() => {
    const fetchStatistics = async () => {
      const res = await getStatisticAction();
      if (res) {
        setStatistics({
          totalRevenue: res.data.data.totalRevenue || 0,
          totalSoldOrder: res.data.data.totalSoldOrder || 0,
          totalRevenuePending: res.data.data.totalRevenuePending || 0,
        });
      }
    };
    fetchStatistics();
  }, []);
  let data: DataType[] = [];
  if (info?.data && Array.isArray(info.data)) {
    data = info.data.flatMap((infos) => {
      return infos.items.map((item) => ({
        key: `${infos._id}-${item.product?._id}`,
        _id: infos._id,
        name: infos.user?.name,
        paymentMethod: infos.method?.method,
        category: item.product.name,
        status: item.status,
      }));
    });
  }
  const nameFilters = Array.from(new Set(data.map((item) => item.name))).map(
    (name) => ({ text: name, value: name })
  );
  const columns: TableColumnsType<DataType> = [
    {
      title: "Họ và Tên",
      dataIndex: "name",
      align: "center",
      filters: nameFilters,

      onFilter: (value, record) =>
        record.name.toLowerCase().includes((value as string).toLowerCase()),
      filterSearch: true,
      sorter: (a, b) => a.name.length - b.name.length,
      sortDirections: ["descend"],
      width: "25%",
    },
    {
      title: "Phương thức thanh toán",
      dataIndex: "paymentMethod",
      align: "center",
      filters: [
        {
          text: "Chuyển khoản",
          value: "Chuyển khoản",
        },
        {
          text: "Thanh toán khi nhận hàng",
          value: "Thanh toán khi nhận hàng",
        },
      ],
      onFilter: (value, record) =>
        record.paymentMethod.startsWith(value as string),
      filterSearch: true,
      width: "25%",
    },
    {
      title: "Sản Phẩm Được Đặt",
      dataIndex: "category",
      align: "center",
      width: "30%",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      filters: [
        {
          text: "Chờ xét duyệt",
          value: "Đang chờ xét duyệt",
        },
        {
          text: "Đã xác nhận",
          value: "Đã xác nhận",
        },
      ],
      onFilter: (value, record) => record.status.startsWith(value as string),
      filterSearch: true,
      width: "30%",
    },
  ];

  const onChange: TableProps<DataType>["onChange"] = (
    pagination,
    filters,
    sorter,
    extra
  ) => {
    console.log("params", pagination, filters, sorter, extra);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getStaticsticByMonthAction();
        setDataM(res?.data);
      } catch (err) {
        console.error("Lỗi khi gọi API:", err);
      }
    };

    fetchData();
  }, []);

  console.log(dataM)
  const handleExportExcel = () => {
    // Xuất theo dữ liệu thống kê tháng từ getStaticsticByMonthAction (dataM)
    const rows = (dataM).map((m) => ({
      Tháng: m.month,
      "Doanh thu (VND)": m.totalRevenue,
      "Số đơn hàng": m.totalOrder,
    }));


    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Monthly Stats");

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    XLSX.writeFile(workbook, `monthly_stats_${yyyy}${mm}${dd}.xlsx`);
  };

  return (
    <>
      <div className="admin-title">
        <h1>Tổng Quan</h1>
      </div>
      <div className="admin-card-container">
        <Row gutter={16} justify="center">
          <Col span={6} style={{ borderRadius: "30px" }}>
            <Card
              title={
                <DollarOutlined style={{ fontSize: "30px", color: "yellow" }} />
              }
            >
              <div className="totalRevenue-title">
                <h3 style={{ fontWeight: "600" }}>Tổng Doanh Thu</h3>
              </div>
              <div className="totalRevenue-price">
                <h1 style={{ fontWeight: "900", transform: "skew(-5deg)" }}>
                  {changeCurrencyVnd(statistics.totalRevenue)}
                </h1>
              </div>
            </Card>
          </Col>
          <Col span={6} style={{ borderRadius: "30px" }}>
            <Card
              title={
                <CheckCircleOutlined
                  style={{ fontSize: "30px", color: "green" }}
                />
              }
            >
              <div className="totalSoldOrder-title">
                <h3 style={{ fontWeight: "600" }}>Số Đơn Hàng Đã Xác Nhận</h3>
              </div>
              <div className="totalSoldOrder-quantity">
                <h1 style={{ fontWeight: "900", transform: "skew(-5deg)" }}>
                  {statistics.totalSoldOrder}
                </h1>
              </div>
            </Card>
          </Col>
          <Col span={6} style={{ borderRadius: "30px" }}>
            <Card
              title={
                <ClockCircleOutlined
                  style={{ fontSize: "30px", color: "red" }}
                />
              }
            >
              <div className="totalPendingOrder-title">
                <h3 style={{ fontWeight: "600" }}>Số Đơn Hàng Chờ Xác Nhận</h3>
              </div>
              <div className="totalPendingOrder-quantity">
                <h1 style={{ fontWeight: "900", transform: "skew(-5deg)" }}>
                  {statistics.totalRevenuePending}
                </h1>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      <div
        className="admin-chart-container"
        style={{ width: "100%", height: 400 }}
      >
        <div className="chart-title">
          <h2>Doanh thu và số đơn hàng theo tháng</h2>
          <div>
            <Button onClick={handleExportExcel}>Xuất File</Button>
          </div>
        </div>

        <ResponsiveContainer>
          <BarChart
            data={dataM}
            margin={{
              top: 20,
              right: 20,
              bottom: 100,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip
              formatter={(value, name) => {
                if (name === "totalRevenue") {
                  return [
                    value.toLocaleString("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }),
                    "Doanh thu",
                  ];
                }
                return [value, "Số đơn hàng"];
              }}
            />
            <Legend
              formatter={(value) =>
                value === "totalRevenue" ? "Doanh thu" : "Số đơn hàng"
              }
            />
            <Bar dataKey="totalRevenue" fill="#8884d8" />
            <Bar dataKey="totalOrder" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="admin-table-container">
        <div className="admin-table-title">
          <h1>Khách Hàng</h1>
        </div>
        <Table<DataType>
          columns={columns}
          dataSource={data}
          onChange={onChange}
        />
      </div>
    </>
  );
};

export default AdminCard;
