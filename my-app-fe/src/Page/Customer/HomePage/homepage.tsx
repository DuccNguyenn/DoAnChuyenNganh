"use client";
import "@/Page/Customer/HomePage/homepage.scss";
import ImgSlider from "@/img/slider1.png";
import Image from "next/image";
import {
  CustomerServiceOutlined,
  SafetyCertificateOutlined,
  SyncOutlined,
  TruckOutlined,
} from "@ant-design/icons";
import Banner1 from "@/img/banner1.png";
import Banner2 from "@/img/banner2.png";
import { useRouter } from "next/navigation";
import { Button } from "antd";

const HomePage = () => {
  const router = useRouter();
  return (
    <>
      <div className="home-container">
        <section className="home-hero">
          <div className="home-hero_content">
            <span className="home-hero_badge">Fresh & Organic</span>
            <h1>
              Trái cây sạch giao tận nhà <span>chỉ trong vài giờ</span>
            </h1>
            <p>
              Khám phá hơn 200+ sản phẩm tươi mới mỗi ngày từ Green Grocery.
              Chúng tôi thu hoạch, đóng gói và giao nhanh để bạn luôn nhận được
              chất lượng tốt nhất.
            </p>
            <div className="home-hero_actions">
              <Button
                type="primary"
                size="large"
                onClick={() => router.push("/shop")}
              >
                Mua ngay
              </Button>
              <Button size="large" onClick={() => router.push("/about")}>
                Tìm hiểu thêm
              </Button>
            </div>
            <div className="home-hero_stats">
              <div>
                <strong>15k+</strong>
                <span>Khách hàng hài lòng</span>
              </div>
              <div>
                <strong>120+</strong>
                <span>Sản phẩm có sẵn</span>
              </div>
            </div>
          </div>
          <div className="home-hero_media">
            <Image src={ImgSlider} alt="Trái cây tươi" priority />
          </div>
        </section>

        <section className="home-highlights">
          {[
            {
              icon: <CustomerServiceOutlined />,
              title: "Hỗ trợ 24/7",
              desc: "Tư vấn tận tình mọi lúc",
            },
            {
              icon: <SafetyCertificateOutlined />,
              title: "Thanh toán an toàn",
              desc: "Nhiều phương thức linh hoạt",
            },
            {
              icon: <SyncOutlined />,
              title: "Đổi trả dễ dàng",
              desc: "Miễn phí trong 48 giờ",
            },
            {
              icon: <TruckOutlined />,
              title: "Miễn phí giao nhanh",
              desc: "Đơn từ 299.000đ",
            },
          ].map((item) => (
            <div className="highlight-card" key={item.title}>
              <div className="icon">{item.icon}</div>
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
            </div>
          ))}
        </section>

        <section className="home-promos">
          <div className="promo-large">
            <Image src={Banner1} alt="Khuyến mãi mùa hè" />
            <div className="promo-content">
              <span>Summer sale</span>
              <h3>Giảm 40% trái cây nhập khẩu</h3>
              <p>Số lượng giới hạn – giao nhanh trong ngày.</p>
              <Button onClick={() => router.push("/shop")}>Shop now</Button>
            </div>
          </div>
          <div className="promo-small">
            <div className="promo-small_content">
              <h4>Fresh • Delivered • Daily</h4>
              <p>Đặt trước 10h sáng, nhận hàng trước 14h.</p>
            </div>
            <Image src={Banner2} alt="Giao hàng mỗi ngày" />
          </div>
        </section>
      </div>
    </>
  );
};

export default HomePage;
