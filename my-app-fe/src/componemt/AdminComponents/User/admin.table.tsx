"use client";
import { Button, Popconfirm, Table, Input, Space } from "antd";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DeleteTwoTone, EditTwoTone, SearchOutlined } from "@ant-design/icons";
import { useState, useEffect } from "react";
import UserCreate from "./admin.create";
import UserUpdate from "./admin.update";
import { handleDeleteUserAction } from "@/utils/action";
import { sendRequest } from "@/utils/api";
import { useSession } from "next-auth/react";
import { title } from "process";
import { toast } from "react-toastify";

interface IProp {
  users: any[];
  meta: {
    total: number;
    pageSize: number;
    page: number;
    current: number;
  };
}

const UserTable = (props: IProp) => {
  const { users: initialUsers, meta: initialMeta } = props;
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const { data: session } = useSession();
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState<boolean>(false);
  const [isDataUpdate, setIsDataUpdate] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [users, setUsers] = useState<any[]>(initialUsers);
  const [meta, setMeta] = useState(initialMeta);
  const [loading, setLoading] = useState<boolean>(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else {
        // Reset to original data when search is empty
        setUsers(initialUsers);
        setMeta(initialMeta);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm, initialUsers, initialMeta]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/users/search`,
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
        setUsers(res.data);
        setMeta({
          total: res.data.length,
          pageSize: res.data.length,
          page: 1,
          current: 1,
        });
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
    setUsers(initialUsers);
    setMeta(initialMeta);
  };
  const handleDelete = async (_id : string) => {
    const res = await handleDeleteUserAction(_id)

    if(res) {
      toast.success("Xoá thành công")
    }else {
      toast.error("Xoá thất bại")
    }
  }

  const columns = [
    {
      title: "STT",
      render: (_: any, record: any, index: any) => {
        return <>{index + 1 + (meta.current - 1) * meta.pageSize}</>;
      },
    },
    {
      title: "Mã người dùng",
      dataIndex: "_id",
    },
    {
      title: "Tên",
      dataIndex: 'name'
    },

    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Thao tác",
      render: (text: any, record: any, index: any) => {
        return (
          <>
            <EditTwoTone
              twoToneColor="#f57800"
              style={{ cursor: "pointer", margin: "0 20px" }}
              onClick={() => {
                setIsUpdateOpen(true);
                setIsDataUpdate(record);
              }}
            ></EditTwoTone>

            <Popconfirm
              placement="leftTop"
              title={"Xác nhận xóa user"}
              description={"Bạn có chắc chắn muốn xóa user này ?"}
              onConfirm={async () => handleDelete(record._id)}
              okText="Xác nhận"
              cancelText="Hủy"
            >
              <span style={{ cursor: "pointer" }}>
                <DeleteTwoTone twoToneColor="#ff4d4f" />
              </span>
            </Popconfirm>
          </>
        );
      },
    },
  ];
  const onChange = (pagination: any, filters: any, sorter: any, extra: any) => {
    if (!searchTerm.trim() && pagination && pagination.current) {
      const params = new URLSearchParams(searchParams);
      params.set("current", pagination.current);
      replace(`${pathname}?${params.toString()}`);
    }
  };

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
        <span style={{fontSize:'25px', fontWeight:'500'}}>Quản lí người dùng</span>
        <Button
          onClick={() => {
            setIsCreateOpen(true);
          }}
        >
          Thêm mới
        </Button>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Input
            placeholder="Tìm kiếm theo tên hoặc email..."
            prefix={<SearchOutlined />}
            style={{ width: 300 }}
            value={searchTerm}
            onChange={handleSearchInputChange}
            onPressEnter={handleSearch}
            allowClear
          />
          {searchTerm && (
            <Button onClick={handleClearSearch}>Xóa tìm kiếm</Button>
          )}
        </Space>
        {searchTerm && (
          <div style={{ marginTop: 8, color: "#666" }}>
            {loading
              ? "Đang tìm kiếm..."
              : users.length > 0
              ? `Tìm thấy ${users.length} kết quả cho "${searchTerm}"`
              : `Không tìm thấy kết quả nào cho "${searchTerm}"`}
          </div>
        )}
      </div>
      <Table
        bordered
        dataSource={users}
        columns={columns}
        rowKey={"_id"}
        pagination={
          searchTerm.trim()
            ? false
            : {
                current: meta?.current,
                pageSize: meta?.pageSize,
                showSizeChanger: true,
                total: meta?.total,
                showTotal: (total, range) => {
                  return (
                    <div>
                      {" "}
                      {range[0]}-{range[1]} trên {total} rows
                    </div>
                  );
                },
              }
        }
        onChange={onChange}
        loading={loading}
      />
      <UserCreate
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
      />

      <UserUpdate
        isUpdateOpen={isUpdateOpen}
        setIsUpdateOpen={setIsUpdateOpen}
        dataUpdate={isDataUpdate}
        setDataUpdate={setIsDataUpdate}
      />
    </>
  );
};

export default UserTable;
