"use client";
import { Button, Popconfirm, Table, Input, Space } from "antd";
import { DeleteTwoTone, EditTwoTone, SearchOutlined } from "@ant-design/icons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import ProductCreate from "./product.create";
import { handleDeleteProductAction } from "@/utils/action";
import ProductUpdate from "./product.update";
import { sendRequest } from "@/utils/api";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

interface IProp {
  products: any[];
  meta: {
    total: number;
    pageSize: number;
    page: number;
    current: number;
  };
}
const ProductTable = (props: IProp) => {
  const { products: initialProducts, meta: initialMeta } = props;
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const { data: session } = useSession();
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState<boolean>(false);
  const [isDataUpdate, setIsDataUpdate] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [products, setProducts] = useState<any[]>(initialProducts);
  const [meta, setMeta] = useState(initialMeta);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else {
        setProducts(initialProducts);
        setMeta(initialMeta);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, initialProducts, initialMeta]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/products/search`,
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
        setProducts(res.data);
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
    setProducts(initialProducts);
    setMeta(initialMeta);
  };

  const handleDelete = async (_id: string) => {
    const res = await handleDeleteProductAction(_id);
    if (res) {
      toast.success("Xoá thành công");
    } else {
      toast.error("Xoá thất bại");
    }
  };

  const categorifilters = Array.from(
    new Set(products.map((item) => item.categori.name))
  ).map((name) => ({ text: name, value: name }));

  const columns = [
    {
      title: "STT",
      render: (_: any, record: any, index: any) => {
        return <>{index + 1 + (meta.current - 1) * meta.pageSize}</>;
      },
      align: "center" as const,
    },
    {
      title: "Mã sản phẩm",
      dataIndex: "_id",
      align: "center" as const,
    },
    {
      title: "Hình ảnh",
      render: (text: any, record: any, index: any) => {
        return (
          <img
            src={record?.image}
            alt=""
            width={100}
            height={100}
            style={{ margin: "0 auto" }}
          />
        );
      },
      align: "center" as const,
    },

    {
      title: "Tên sản phẩm",
      dataIndex: "name",
      align: "center" as const,
    },
    {
      title: "Giá",
      dataIndex: "price",
      align: "center" as const,
      sorter: (a, b) => a.price - b.price,
      sortDirections: ["descend"],
    },

    {
      title: "Số lượng",
      dataIndex: "quantity",
      align: "center" as const,
    },
    {
      title: "Chi tiết",
      dataIndex: "description",
      width: 250,
      render: (text: string) => (
        <div
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {text}
        </div>
      ),
      align: "center" as const,
    },
    {
      title: "Danh mục",
      dataIndex: "categori",
      render: (text: any, record: any, index: any) => {
        return <>{record?.categori?.name}</>;
      },
      align: "center" as const,
      filters: categorifilters,
      onFilter: (value, record) =>
        record.name.toLowerCase().includes((value as string).toLowerCase()),
      filterSearch: true,
    },

    {
      title: "Thao tác",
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
              title={"Xác nhận xóa sản phẩm"}
              description={"Bạn có chắc chắn muốn xóa sản phẩm này ?"}
              onConfirm={async () => {
                handleDelete(record._id);
              }}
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
      align: "center" as const,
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
        <span style={{fontSize:'25px', fontWeight:'500'}}>Quản lí sản phẩm</span>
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
            placeholder="Tìm kiếm theo tên hoặc mô tả..."
            prefix={<SearchOutlined />}
            style={{ width: 300 }}
            value={searchTerm}
            onChange={handleSearchInputChange}
            onPressEnter={handleSearch}
            allowClear
            hidden
          />
          {searchTerm && (
            <Button onClick={handleClearSearch}>Xóa tìm kiếm</Button>
          )}
        </Space>
        {searchTerm && (
          <div style={{ marginTop: 8, color: "#666" }}>
            {loading
              ? "Đang tìm kiếm..."
              : products.length > 0
              ? `Tìm thấy ${products.length} kết quả cho "${searchTerm}"`
              : `Không tìm thấy kết quả nào cho "${searchTerm}"`}
          </div>
        )}
      </div>
      <Table
        bordered
        dataSource={products}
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
                      {range[0]}-{range[1]} trên {total} rows
                    </div>
                  );
                },
              }
        }
        onChange={onChange}
        loading={loading}
      />
      <ProductCreate
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
      />
      <ProductUpdate
        isUpdateOpen={isUpdateOpen}
        setIsUpdateOpen={setIsUpdateOpen}
        dataUpdate={isDataUpdate}
        setDataUpdate={setIsDataUpdate}
      />
    </>
  );
};

export default ProductTable;
