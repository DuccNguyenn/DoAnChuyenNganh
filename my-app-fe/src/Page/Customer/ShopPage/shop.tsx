"use client";
import React, { useState } from "react";
import BannerShop from "@/img/bannershop.png";
import Image from "next/image";
import { Button, Card } from "antd";
import { useRouter } from "next/navigation";
import { changeCurrencyVnd } from "@/utils/helper";
import "./shop.scss";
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
  const router = useRouter();

  const uniqueCategories = Array.from(
    new Map(
      products.map((item) => [item?.categori?._id, item.categori])
    ).values()
  );

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.categori._id === selectedCategory)
    : products;

  return (
    <>
      <div className="shop-page">
        <section className="shop-hero">
          <div className="shop-hero_content">
            <span>Green Grocery Marketplace</span>
            <h1>Chọn trái cây theo phong cách của bạn</h1>
            <p>
              Bộ lọc nhanh, phân loại rõ ràng giúp bạn tìm được sản phẩm tươi
              ngon hợp khẩu vị chỉ trong vài giây.
            </p>
          </div>
          <div className="shop-hero_media">
            <Image src={BannerShop} alt="Banner shop" />
          </div>
        </section>

        <section className="shop-filter">
          <button
            className={`chip ${selectedCategory === null ? "active" : ""}`}
            onClick={() => setSelectedCategory(null)}
          >
            Tất cả
          </button>
          {uniqueCategories.map((cat) => (
            <button
              key={cat._id}
              className={`chip ${selectedCategory === cat._id ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat._id)}
            >
              {cat.name}
            </button>
          ))}
        </section>

        <section className="shop-grid">
          {filteredProducts.map((product) => (
            <Card
              key={product._id}
              hoverable
              className="shop-card"
              cover={<img alt={product.name} src={product.image} />}
            >
              <div className="item-name">{product.name}</div>
              <div className="item-price">
                {changeCurrencyVnd(product.price)} / Kg
              </div>
              <Button
                block
                onClick={() => router.push(`/detail/${product._id}`)}
              >
                Xem sản phẩm
              </Button>
            </Card>
          ))}
        </section>
      </div>
    </>
  );
};

export default ShopPage;
