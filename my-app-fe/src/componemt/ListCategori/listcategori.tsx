"use client";
import { Button, Card } from "antd";
import { useState } from "react";
import "@/Page/Customer/HomePage/homepage.scss";
import { useRouter } from "next/navigation";
import { changeCurrencyVnd } from "@/utils/helper";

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
const ListCategori = (props: IProps) => {
  const { products } = props;
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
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
      <section className="list-categori">
        <div className="list-container">
          <div>
            <p className="eyebrow">Danh mục nổi bật</p>
            <h2 className="list-categori__title">Top Categories</h2>
          </div>
          <div className="list-categori__items">
            <button
              className={`chip ${selectedCategory === null ? "active" : ""}`}
              onClick={() => setSelectedCategory(null)}
            >
              Tất cả
            </button>
            {uniqueCategories.map((cat) => (
              <button
                key={cat._id}
                className={`chip ${
                  selectedCategory === cat._id ? "active" : ""
                }`}
                onClick={() => setSelectedCategory(cat._id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="list-categori__products-container">
          <div className="list-categori__products">
            {filteredProducts.slice(0, 6).map((product) => (
              <Card
                key={product._id}
                hoverable
                className="product-card"
                cover={<img alt={product.name} src={product.image} />}
              >
                <div className="item-name">{product.name}</div>
                <div className="item-price">
                  {changeCurrencyVnd(product.price)} / Kg
                </div>
                <Button
                  block
                  // type="primary"
                  onClick={() => router.push(`/detail/${product._id}`)}
                >
                  Xem chi tiết
                </Button>
              </Card>
            ))}
          </div>
          <div className="list-categori__more">
            <Button onClick={() => router.push(`/shop`)} size="large">
              Xem thêm sản phẩm
            </Button>
          </div>
        </div>
      </section>
    </>
  );
};

export default ListCategori;
