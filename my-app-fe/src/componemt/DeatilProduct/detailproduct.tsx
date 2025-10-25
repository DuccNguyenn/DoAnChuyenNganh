"use client";
import { sendRequest } from "@/utils/api";
import Image from "next/image";
import React, { useEffect, useState, useRef } from "react";
import "@/componemt/DeatilProduct/detailproduct.scss";
import {
  Button,
  Input,
  InputNumber,
  InputNumberProps,
  Skeleton,
  Card,
} from "antd";
import { useRouter } from "next/navigation";
import { auth } from "@/auth";
import { getSession } from "next-auth/react";
import { handleBuyProductAction } from "@/utils/action";
import { changeCurrencyVnd } from "@/utils/helper";
import CommentsComponent from "../CommentComponent/comments";
import { toast } from "react-toastify";
const DetailPage = (props: any) => {
  const { id } = props;
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [otherProducts, setOtherProducts] = useState<any>(null);
  const [ispQuantity, setIsQuantity] = useState<any>(1);
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isLongDescription, setIsLongDescription] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  const onChange: InputNumberProps["onChange"] = (value) => {
    setIsQuantity(value);
  };

  useEffect(() => {
    const fetchProduct = async () => {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/products/${id}`,
        method: "GET",
      });
      setProduct(res?.data);
    };
    fetchProduct();
  }, [id]);
  useEffect(() => {
    const fetchOtherProducts = async () => {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/products`,
        method: "GET",
      });
      setOtherProducts(res?.data);
    };
    fetchOtherProducts();
  }, []);

  useEffect(() => {
    const checkLogin = async () => {
      const id = await getIsLogin();
      setUserId(id);
    };
    checkLogin();
  }, []);

  useEffect(() => {
    if (descriptionRef.current) {
      const lineHeight = parseInt(
        window.getComputedStyle(descriptionRef.current).lineHeight,
        10
      );
      const height = descriptionRef.current.offsetHeight;
      if (lineHeight && height > lineHeight * 2) {
        setIsLongDescription(true);
      } else {
        setIsLongDescription(false);
      }
    }
  }, [product?.description]);

  const relatedProducts = otherProducts?.result?.filter(
    (item: any) =>
      item.categori?._id === product?.categori?._id && item._id !== product?._id
  );
  const handleAddCart = async () => {
    const session = await getSession();
    const getId = session?.user._id;
    const getIdProduct = product?.id;
    if (ispQuantity < product?.quantity) {
      const res = await sendRequest<IBackendRes<any>>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/cart`,
        method: "POST",
        body: {
          user: getId,
          items: [
            {
              product: getIdProduct,
              quantity: ispQuantity,
            },
          ],
        },
      });
      if (res?.statusCode === 201) {
        toast.success("Thêm vào giỏ hàng thành công");
      } else {
        toast.error("Thêm vào giỏ hàng thất bại");
      }
    }
    else {
      toast.error('Số lượng vượt quá cho phép')
    }
  };

  const handleBuyProduct = async () => {
    const session = await getSession();
    const getId = session?.user._id;
    const getIdProduct = product?.id;
    const res = await handleBuyProductAction(getId, getIdProduct, ispQuantity);
    if (res?.statusCode === 201) {
      router.push("/cart");
    } else {
      alert("Mua hàng thất bại");
    }
  };

  const getIsLogin = async () => {
    const session = await getSession();
    const getId = session?.user._id;
    return getId;
  };

  return (
    <>
      <div className="detail-container">
        {!product ? (
          <div>
            <Skeleton />
          </div>
        ) : (
          <>
            <div className="detail-product">
              <div className="detail-img">
                <img
                  src={product?.image}
                  alt="Product Image"
                  width={300}
                  height={300}
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className="detail-content">
                <div className="detail-title">
                  <h1>{product?.name}</h1>
                </div>
                <div className="detail-price">
                  <span>Giá: {changeCurrencyVnd(product?.price)}/Kg</span>
                </div>
                <div className="detail-quantity">
                  <h3>
                    Số Lượng:{" "}
                    <InputNumber
                      min={1}
                      max={1000}
                      value={ispQuantity}
                      onChange={onChange}
                      style={{ width: "45px", textAlign: "center" }}
                    />
                  </h3>
                </div>

                <div className="detail-addcart">
                  <Button
                    onClick={() => handleAddCart()}
                    type="primary"
                    style={{
                      backgroundColor: "#ffff",
                      borderColor: "#000",
                      color: "#000",
                      width: "300px",
                      padding: "25px",
                      fontSize: "20px",
                      fontWeight: "bold",
                    }}
                  >
                    Thêm vào giỏ hàng
                  </Button>
                </div>

                {userId ? (
                  <div className="detail-buy">
                    <Button
                      onClick={() => handleBuyProduct()}
                      type="primary"
                      style={{
                        backgroundColor: "#7AEF87",
                        borderColor: "#7AEF87",
                        color: "#fff",
                        width: "300px",
                        padding: "25px",
                        fontSize: "20px",
                        fontWeight: "bold",
                      }}
                    >
                      Mua ngay
                    </Button>
                  </div>
                ) : (
                  <div className="detail-buy">
                    <Button
                      onClick={() => handleBuyProduct()}
                      type="primary"
                      disabled
                      style={{
                        backgroundColor: "#EA1B25",
                        borderColor: "#000",
                        color: "#ffff",
                        width: "300px",
                        padding: "25px",
                        fontSize: "20px",
                        fontWeight: "bold",
                      }}
                    >
                      Mua ngay
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="detail-description">
              <h1>Chi tiết sản phẩm</h1>
              <p
                ref={descriptionRef}
                className={showFullDescription ? "" : "truncate"}
              >
                - {product?.description}
              </p>
              {isLongDescription && (
                <span
                  style={{ color: "#1890ff", cursor: "pointer" }}
                  onClick={() => setShowFullDescription((prev) => !prev)}
                >
                  {showFullDescription ? "Thu gọn" : "Xem thêm"}
                </span>
              )}
            </div>

            {/* <div className="related-products-container">
              <h1>Sản phẩm liên quan</h1>
              <div className="related-products">
                {relatedProducts?.map((item: any) => (
                  <Card
                    key={item._id}
                    className="related-product"
                    hoverable
                    cover={
                      <img
                        src={item.image}
                        alt="Product Image"
                        style={{
                          objectFit: "contain",
                          width: "140px",
                          height: "140px",
                          margin: "0 auto",
                          display: "block",
                        }}
                      />
                    }
                    bodyStyle={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      padding: 0,
                    }}
                  >
                    <h2>{item.name}</h2>
                    <span className="related-product_price">
                      Giá: {changeCurrencyVnd(item.price)}/Kg
                    </span>
                    <div className="related-product_addcart">
                      <Button
                        onClick={() => router.push(`/detail/${item._id}`)}
                      >
                        Xem Thêm
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div> */}
            <CommentsComponent Idproduct={id} />
          </>
        )}
      </div>
    </>
  );
};

export default DetailPage;
