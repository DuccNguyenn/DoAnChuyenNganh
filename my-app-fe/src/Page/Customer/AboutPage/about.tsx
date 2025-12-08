"use client";
import React from "react";
import "./about.scss";
import Image from "next/image";
import BannerShop from "@/img/bannershop.png";
import Introduce from "@/img/introduce.png";
import Story from "@/img/story.png";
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


const AboutPage = ({ comments }: IProps) => {
  const router = useRouter();

  const serviceList = [
    "Giao hàng nhanh, giữ lạnh tiêu chuẩn",
    "Combo quà biếu thiết kế riêng",
    "Trái cây gọt sẵn & nước ép mỗi ngày",
    "Combo dinh dưỡng: mẹ & bé, detox, tăng đề kháng",
    "Tư vấn online, thanh toán linh hoạt",
  ];

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero_content">
          <span>Về Green Grocery</span>
          <h1>Tươi từng quả – Ngọt từng khoảnh khắc</h1>
          <p>
            Chúng tôi chọn lọc trái cây từ những nông trại chất lượng nhất, kết
            hợp quy trình bảo quản hiện đại để mang đến cho bạn bữa ăn lành
            mạnh, an toàn.
          </p>
          <Button size="large" onClick={() => router.push("/shop")}>
            Khám phá sản phẩm
          </Button>
        </div>
        <div className="about-hero_media">
          <Image src={BannerShop} alt="Giới thiệu Green Grocery" priority />
        </div>
      </section>

      <section className="about-section about-intro">
        <div className="about-section_text">
          <p className="eyebrow">Thành lập từ 2018</p>
          <h2>Chúng tôi bắt đầu từ niềm tin vào nông sản Việt</h2>
          <p>
            Green Grocery ra đời bởi những người trẻ yêu nông nghiệp sạch. Từ
            cửa hàng nhỏ đầu tiên, chúng tôi kiên trì xây dựng quy trình thu
            mua, bảo quản và giao hàng tươi ngon nhất đến tay khách hàng.
          </p>
        </div>
        <div className="about-section_media">
          <Image src={Introduce} alt="Introduce" />
        </div>
      </section>

      <section className="about-section about-story">
        <div className="about-section_media">
          <Image src={Story} alt="Story" />
        </div>
        <div className="about-section_text">
          <p className="eyebrow">Hành trình</p>
          <h2>Câu chuyện của chúng tôi</h2>
          <p>
            Mỗi hộp trái cây Green Grocery đều là kết quả của sự hợp tác giữa
            nông dân và đội ngũ kiểm soát chất lượng. Chúng tôi tin rằng trái
            cây sạch không chỉ tốt cho sức khỏe mà còn là cách yêu thương chính
            mình và gia đình.
          </p>
        </div>
      </section>

      <section className="about-section about-service">
        <div className="about-section_text">
          <p className="eyebrow">Dịch vụ</p>
          <h2>Những điều chúng tôi làm tốt nhất</h2>
          <ul>
            {serviceList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Button onClick={() => router.push("/shop")}>Đặt hàng ngay</Button>
        </div>
        <div className="about-section_media">
          <Image src={Service} alt="Service" />
        </div>
      </section>

      <section className="about-comments">
        <h2>Khách hàng nói gì về chúng tôi</h2>
        <div className="comments-grid">
          {Array.isArray(comments) && comments.length > 0 ? (
            comments.slice(0, 3).map((item) => (
              <div className="comment-card" key={item._id}>
                <Image src={Comments} alt="Icon" width={32} height={32} />
                <p>{item.content}</p>
                <div className="comment-user">
                  <Avatar
                    size={48}
                    src={"https://randomuser.me/api/portraits/women/44.jpg"}
                  />
                  <div>
                    <strong>{item.userId?.name || "Ẩn danh"}</strong>
                    <span>Khách hàng Green Grocery</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>Chưa có nhận xét</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
