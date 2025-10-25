"use client";
import { handleDeleteComment } from "@/utils/action";
import { Button, Space, Table, TableProps, message, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CommentUpdate from "./comment.update";
import { sendRequest } from "@/utils/api";
import { useSession } from "next-auth/react";

interface DataType {
  key: string;
  _id: string;
  content: string;
  name: string;
  email: string;
  nameproduct?: string;
}

interface Product {
  _id: string;
  name: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

interface Comment {
  _id: string;
  content: string;
  productId: Product | null;
  userId: User;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface IProps {
  comments: Comment[];
}

const CommentTable = (props: IProps) => {
  const { comments } = props;
  const router = useRouter();
  const { data: session } = useSession();
  const [isUpdateOpen, setIsUpdateOpen] = useState<boolean>(false);
  const [isDataUpdate, setIsDataUpdate] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [dataSourceState, setDataSourceState] = useState<DataType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setDataSourceState(
      comments.map((item) => ({
        key: `${item._id}`,
        _id: item._id,
        content: item.content,
        name: item.userId?.name || "",
        email: item.userId?.email || "",
        nameproduct: item.productId?.name,
      }))
    );
  }, [comments]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else {
        setDataSourceState(
          comments.map((item) => ({
            key: `${item._id}`,
            _id: item._id,
            content: item.content,
            name: item.userId?.name || "",
            email: item.userId?.email || "",
            nameproduct: item.productId?.name,
          }))
        );
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, comments]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/comments/search`,
        method: "GET",
        queryParams: {
          q: searchTerm.trim(),
          limit: 50,
        },
        headers: {
          Authorization: `Bearer ${session?.user?.access_token}`,
        },
      });
      if (res?.data) {
        const searchedData = res.data.map((item: any) => ({
          key: `${item._id}`,
          _id: item._id,
          content: item.content,
          name: item.userId?.name || "",
          email: item.userId?.email || "",
          nameproduct: item.productId?.name,
        }));
        setDataSourceState(searchedData);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setDataSourceState(
      comments.map((item) => ({
        key: `${item._id}`,
        _id: item._id,
        content: item.content,
        name: item.userId?.name || "",
        email: item.userId?.email || "",
        nameproduct: item.productId?.name,
      }))
    );
  };

  const handleDelete = async (commentId: string) => {
    try {
      const result = await handleDeleteComment(commentId);

      if (result?.statusCode === 401) {
        toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
        return;
      }

      if (Number(result?.statusCode) >= 400) {
        console.log("HTTP Error:", result?.statusCode, result?.message);
        toast.error(result?.message || "Xóa bình luận thất bại");
        return;
      }
      if (result?.statusCode === 200 || result?.data) {
        toast.success("Xóa bình luận thành công");
      } else {
        toast.error(result?.message || "Xóa bình luận thất bại");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi xóa bình luận");
    }
  };

  const columns: TableProps<DataType>["columns"] = [
    {
      title: "Mã Bình Luận",
      dataIndex: "_id",
      align: "center",
    },
    {
      title: "Bình Luận",
      dataIndex: "content",
      align: "center",
    },
    {
      title: "Tên Khách Hàng",
      dataIndex: "name",
      align: "center",
    },
    {
      title: "Email",
      dataIndex: "email",
      align: "center",
    },
    {
      title: "Sản Phẩm",
      dataIndex: "nameproduct",
      align: "center",
      render: (text: string) => text || "N/A",
    },
    {
      title: "Action",
      align: "center",
      render: (text: any, record: any, index: any) => {
        return (
          <>
            <Space>
              <Button
                type="primary"
                color="green"
                onClick={() => {
                  setIsUpdateOpen(true);
                  setIsDataUpdate(record);
                }}
              >
                Sửa
              </Button>
              <Button
                type="primary"
                danger
                onClick={() => handleDelete(record._id)}
              >
                Xóa
              </Button>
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
        <span>Manager Comments</span>
      </div>
      <div style={{ marginBottom: 20 }}>
        <Input
          placeholder="Tìm kiếm theo nội dung, tên khách hàng, email..."
          prefix={<SearchOutlined />}
          style={{ width: 350 }}
          value={searchTerm}
          onChange={handleSearchInputChange}
          onPressEnter={handleSearch}
          allowClear
        />
        {searchTerm && (
          <Button onClick={handleClearSearch} style={{ marginLeft: 8 }}>
            Xóa tìm kiếm
          </Button>
        )}
        {searchTerm && (
          <div style={{ marginTop: 8, color: "#666" }}>
            {loading
              ? "Đang tìm kiếm..."
              : dataSourceState.length > 0
              ? `Tìm thấy ${dataSourceState.length} kết quả cho "${searchTerm}"`
              : `Không tìm thấy kết quả nào cho "${searchTerm}"`}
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
      <CommentUpdate
        isUpdateOpen={isUpdateOpen}
        setIsUpdateOpen={setIsUpdateOpen}
        dataUpdate={isDataUpdate}
        setDataUpdate={setIsDataUpdate}
      />
    </>
  );
};

export default CommentTable;
