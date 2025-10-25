"use client";
import React from "react";
import { Button, Popconfirm, Table, Input, Space } from "antd";
import { DeleteTwoTone, EditTwoTone, SearchOutlined } from "@ant-design/icons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { sendRequest } from "@/utils/api";
import { useSession } from "next-auth/react";
import CategoriCreate from "./admin.create";
import CategoriUpdate from "./admin.update";
import { handleDeleteCategoriAction } from "@/utils/action";
import { toast } from "react-toastify";

interface IProp {
  categoris: any[];
  meta: {
    total: number;
    pageSize: number;
    page: number;
    current: number;
  };
}
const CategoriTable = (props: IProp) => {
  const { categoris, meta } = props;
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const { data: session } = useSession();
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState<boolean>(false);
  const [isDataUpdate, setIsDataUpdate] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [categorisState, setCategorisState] = useState<any[]>(categoris);
  const [metaState, setMetaState] = useState(meta);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else {
        setCategorisState(categoris);
        setMetaState(meta);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, categoris, meta]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/categoris/search`,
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
        setCategorisState(res.data);
        setMetaState({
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
    setCategorisState(categoris);
    setMetaState(meta);
  };

  const handleDelete = async (_id: string) => {
    const res = await handleDeleteCategoriAction(_id);
    if (res) {
      toast.success("Xoá thành công");
    } else {
      toast.error("Xoá thất bại");
    }
  };

  const columns = [
    {
      title: "STT",
      render: (_: any, record: any, index: any) => {
        return <>{index + 1 + (metaState.current - 1) * metaState.pageSize}</>;
      },
      align: "center" as const,
    },
    {
      title: "Mã Danh Mục Sản Phẩm",
      dataIndex: "_id",
      align: "center" as const,
    },
    {
      title: "Tên danh mục",
      dataIndex: "name",
      align: "center" as const,
    },
    {
      title: "Thao tác",
      align: "center" as const,
      render: (text: any, record: any, index: any) => {
        return (
          <>
            <EditTwoTone
              twoToneColor="#f57800"
              style={{ cursor: "pointer", marginRight: "10px" }}
              onClick={() => {
                setIsUpdateOpen(true);
                setIsDataUpdate(record);
              }}
            ></EditTwoTone>

            <Popconfirm
              placement="leftTop"
              title={"Xác nhận xóa categori"}
              description={"Bạn có chắc chắn muốn xóa categori này ?"}
              onConfirm={() => handleDelete(record._id)}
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
        <span style={{fontSize:'25px', fontWeight:'500'}}>Quản lí danh mục</span>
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
            placeholder="Tìm kiếm theo tên danh mục..."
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
              : categorisState.length > 0
              ? `Tìm thấy ${categorisState.length} kết quả cho "${searchTerm}"`
              : `Không tìm thấy kết quả nào cho "${searchTerm}"`}
          </div>
        )}
      </div>
      <Table
        bordered
        dataSource={categorisState}
        columns={columns}
        rowKey={"_id"}
        pagination={
          searchTerm.trim()
            ? false
            : {
                current: metaState?.current,
                pageSize: metaState?.pageSize,
                showSizeChanger: true,
                total: metaState?.total,
                showTotal: (total, range) => {
                  return (
                    <div>
                      {range[0]}-{range[1]} trên {total} rows
                    </div>
                  );
                },
              }
        }
        onChange={onChange}
        loading={loading}
      />
      <CategoriCreate
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
      />
      <CategoriUpdate
        isUpdateOpen={isUpdateOpen}
        setIsUpdateOpen={setIsUpdateOpen}
        dataUpdate={isDataUpdate}
        setDataUpdate={setIsDataUpdate}
      />
    </>
  );
};

export default CategoriTable;
