"use client";
import React, { useState } from "react";
import BannerShop from "@/img/bannershop.png";
import Image from "next/image";
import { Button, Card, Menu, MenuProps } from "antd";
import { CheckCircleFilled, CheckCircleOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { changeCurrencyVnd } from "@/utils/helper";
import "./shop.scss";
type MenuItem = Required<MenuProps>["items"][number];
interface ICategory {
  _id: string;
  name: string;
}

interface IProduct {
  _id: string;
  name: string;
  price: number;
  categori: ICategory;
  description: string;
  image: string;
}
interface IProps {
  products: IProduct[];
}

const ShopPage = (props: IProps) => {
  const { products } = props;
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const uniqueCategories = Array.from(
    new Map(
      products.map((item) => [item?.categori?._id, item.categori])
    ).values()
  );
  const categoryMenuItems: MenuItem[] = [
    {
      key: "all",
      label: (
        <span style={{ display: "flex", alignItems: "center" }}>
          {selectedCategory === null ? (
            <CheckCircleFilled style={{ color: "#7AEF87", marginRight: 8 }} />
          ) : (
            <CheckCircleOutlined style={{ color: "#ccc", marginRight: 8 }} />
          )}
          Tất cả
        </span>
      ),
    },
    ...uniqueCategories.map((cat) => ({
      key: cat._id,
      label: (
        <span style={{ display: "flex", alignItems: "center" }}>
          {selectedCategory === cat._id ? (
            <CheckCircleFilled style={{ color: "#7AEF87", marginRight: 8 }} />
          ) : (
            <CheckCircleOutlined style={{ color: "#ccc", marginRight: 8 }} />
          )}
          {cat.name}
        </span>
      ),
    })),
  ];
  const items: MenuItem[] = [
    {
      key: "sub1",
      label: "Tất cả danh mục",
      style: { color: "#333" },
      children: [
        {
          key: "g1",
          type: "group",
          children: categoryMenuItems,
        },
      ],
    },
    {
      type: "divider",
    },
  ];
  const onClick: MenuProps["onClick"] = (e) => {
    if (e.key === "all") {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(e.key);
    }
  };
  const filteredProducts = selectedCategory
    ? products.filter((p) => p.categori._id === selectedCategory)
    : products;
  const router = useRouter();
  return (
    <>
      <div className="shop-container">
        <div className="shop-container_banner">
          <Image
            src={BannerShop}
            alt="shop"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>

        <div className="shop-container_list">
          <div className="list__categoris">
            <Menu
              onClick={onClick}
              style={{ width: 256 }}
              defaultSelectedKeys={["all"]}
              defaultOpenKeys={["sub1"]}
              mode="inline"
              items={items}
            />
          </div>
          <div className="list__products">
            {filteredProducts.map((product) => (
              <Card
                key={product._id}
                hoverable
                style={{
                  width: "300px",
                  height: "310px",
                  margin: "10px",
                  borderRadius: "10px",
                }}
                cover={
                  <img alt="example" src={product.image} className="item-img" />
                }
              >
                <div className="item-name">{product.name}</div>
                <div className="item-price">
                  Giá: {changeCurrencyVnd(product.price)} / Kg
                </div>
                <div className="item-addcart">
                  <Button
                    onClick={() => router.push(`/detail/${product._id}`)}
                    style={{
                      backgroundColor: "#7AEF87",
                      borderColor: "#7AEF87",
                      color: "#fff",
                    }}
                  >
                    Xem Thêm
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="shop-container_footer">
          
        </div>
      </div>
    </>
  );
};

export default ShopPage;
