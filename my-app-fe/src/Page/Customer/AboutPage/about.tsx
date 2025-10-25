"use client";
import React from "react";
import "./about.scss";
import Image from "next/image";
import BannerShop from "@/img/bannershop.png";
import Story1 from "@/img/story1.png";
import Story from "@/img/story.png";
import Introduce from "@/img/introduce.png";
import Product from "@/img/product.png";
import Service from "@/img/service.png";
import Comments from "@/img/comment.png";
import { Button, Avatar } from "antd";
import { useRouter } from "next/navigation";
interface User {
  _id: string;
  name: string;
  email: string;
}

interface Product {
  _id: string;
  name: string;
}



interface Comment {
  _id: string;
  content: string;
  productId: Product;
  userId: User;
  createdAt: string;
  updatedAt: string;
}
interface IProps {
  comments: Comment[];
}


const AboutPage = (props: IProps) => {
  const router = useRouter();
  const { comments } = props;
  return (
    <>
      <div className="about-container">
        <div className="about-container__banner">
          
          <Image
            src={BannerShop}
            alt="shop"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />{" "}
        </div>
        <div className="about-container__content">
          <div className="content-introduce">
            <div className="introduce__content">
              <div className="content--title">
                <h1>
                  GIỚI THIỆU VỀ <br />
                  GREEN GROCERY
                </h1>
              </div>
              <div className="content--description" style={{ width: "550px" }}>
                <span>
                  Green Grocery là cửa hàng chuyên cung cấp trái cây tươi sạch,
                  được tuyển chọn từ những nông trại uy tín trong và ngoài nước.
                  Với phương châm "Tươi từng quả – Ngọt từng khoảnh khắc", chúng
                  tôi cam kết mang đến cho bạn và gia đình những sản phẩm chất
                  lượng, an toàn và giàu dinh dưỡng mỗi ngày.
                </span>
              </div>
            </div>
            <div className="introduce__img">
              <Image src={Introduce} alt="introduce" />
            </div>
          </div>
          <div className="content-story">
            <div className="story__img">
              <Image
                src={Story}
                alt=""
                style={{
                  width: "900px",
                  objectFit: "contain",
                  height: "685px",
                  position: "relative"
                }}
              />
              <Image
                src={Story1}
                alt=""
                style={{
                  width: "656px",
                  objectFit: "contain",
                  height: "656px",
                  position: "absolute",
                  left: "240px",
                  bottom: "-1187px",
                  // top: '1387px'
                }}
              />
            </div>

            <div className="story__content">
              <div className="title">
                <h1>
                  CÂU CHUYỆN <br />
                  <span className="subtitle">CỦA CHÚNG TÔI</span>
                </h1>
              </div>
              <div className="description">
                <span>
                  Green Grocery được thành lập bởi những người trẻ yêu nông sản
                  Việt và mong muốn thay đổi thói quen tiêu dùng trái cây theo
                  hướng sạch – xanh – lành mạnh. Từ những ngày đầu bán tại một
                  cửa hàng nhỏ, chúng tôi đã không ngừng nỗ lực cải tiến quy
                  trình tuyển chọn, bảo quản và vận chuyển – để mỗi lần bạn mở
                  hộp trái cây Green Grocery đều là một trải nghiệm tươi mới
                  trọn vẹn.
                </span>
              </div>
            </div>
          </div>

          <div className="content-product">
            <div className="product__content">
              <div className="title">
                <h1>
                  SẢN PHẨM CỦA <br />
                  GREEN GROCERY
                </h1>
              </div>

              <div className="description">
                <span>
                  Trái cây theo mùa trong nước: xoài, dưa hấu, vú sữa, măng cụt,
                  sầu riêng,... Trái cây nhập khẩu cao cấp: nho Mỹ, táo New
                  Zealand, lê Hàn Quốc, kiwi Ý,... Combo trái cây: ăn vặt, biếu
                  tặng, detox, mẹ và bé,... Trái cây sơ chế & nước ép tươi mỗi
                  ngà
                </span>
              </div>
            </div>
            <div className="product__img">
              <Image
                src={Product}
                alt=""
                style={{ objectFit: "contain", marginLeft: "80px" }}
              />
            </div>
          </div>

          <div className="content-service">
            <div className="service__content">
              <div className="title">
                <h1>DỊCH VỤ ĐẶC BIỆT</h1>
              </div>

              <div className="description">
                <ul className="service-list">
                  <li>
                  Giao hàng tận nơi nhanh chóng, đóng gói kỹ, giữ lạnh tốt
                  </li>
                  <li>Combo quà biếu sang trọng, thiết kế theo yêu cầu</li>
                  <li>
                    Trái cây gọt sẵn & nước ép tươi, tiện lợi – dinh dưỡng
                  </li>
                  <li>
                    Combo theo nhu cầu: giảm cân, mẹ & bé, tăng đề kháng,...
                  </li>
                  <li>
                    Đặt hàng online dễ dàng, tư vấn nhiệt tình, thanh toán linh
                    hoạt
                  </li>
                </ul>
              </div>

              <div className="btn-shop">
                <Button
                  style={{ backgroundColor: "#42CD52", color: "#fff" }}
                  onClick={() => router.push("/shop")}
                >
                  Shop Now
                </Button>
              </div>
            </div>

            <div className="service__img">
              <Image
                src={Service}
                alt="service"
                style={{
                  objectFit: "contain",
                }}
              />
            </div>
          </div>

          <div className="content-comment">
            <div className="title">Một Số Lời Nhận Xét</div>

            <div className="comments-card">
              <div className="card-detail">
                <div className="detial--comment">
                  {Array.isArray(comments) && comments.length > 0 ? (
                    <div className="comments-list">
                      {comments.map((item) => (
                        <div className="comment-item" key={item._id}>
                          <div className="comment-icon">
                            <Image
                              src={Comments}
                              alt="icon"
                              width={24}
                              height={24}
                            />
                          </div>
                          <div className="comment-content">{item.content}</div>
                          <div className="comment-user">
                            <Avatar
                              size={48}
                              src={
                                "https://randomuser.me/api/portraits/women/44.jpg"
                              }
                            />
                            <div className="user-info">
                              <div className="user-name">
                                {item.userId?.name || "Ẩn danh"}
                              </div>
                              <div className="user-role">Khách Hàng</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div>Chưa có nhận xét</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AboutPage;
