"use client";
import React, { useState } from "react";
import type { FormProps } from "antd";
import "./login.scss";
import {
  Button,
  Checkbox,
  Col,
  Divider,
  Form,
  Input,
  Row,
  Typography,
  notification,
} from "antd";
import Link from "next/link";
import Logo from "@/img/logo.png";
import { getSession } from "next-auth/react";
import { authenticate } from "@/utils/action";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ModalChangePass from "./modal.changepass";
import Image from "next/image";
import BannerLogin from "@/img/bannerlogin.png";

const { Title, Text } = Typography;

const Login = () => {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  type FieldType = {
    password?: string;
    email?: string;
    remember?: string;
  };

  const onFinish: FormProps<FieldType>["onFinish"] = async (values: any) => {
    const { username, password } = values;
    const res = await authenticate(username, password);

    if (res?.error) {
      toast.error(res.error, { position: "top-right", autoClose: 3000 });
      return;
    }

    let session = await getSession();

    if (!session || !session.user) {
      notification.error({ message: "Không thể lấy thông tin user!" });
      return;
    }

    const userRole = session.user.role;
    toast.success("Đăng nhập thành công", {
      position: "top-right",
      autoClose: 3000,
    });

    // Force reload trang để đảm bảo session được cập nhật hoàn toàn
    setTimeout(() => {
      if (userRole === "ADMIN") {
        window.location.href = "/dashboard";
      } else {
        window.location.href = "/";
      }
    }, 500); // Delay để toast hiển thị
  };

  return (
    <Row style={{ minHeight: "100vh", margin: 0 }}>
      <Col
        xs={0}
        md={18}
        style={{
          height: "100vh",
          padding: 0,
          margin: 0,
        }}
      >
        <Image
          src={BannerLogin}
          fill
          alt=""
          style={{
            objectFit: "cover",
            backgroundColor: "#fff",
          }}
        />
      </Col>
      <Col
        xs={24}
        md={6}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
          padding: 0,
          margin: 0,
          minHeight: "100vh",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 400,
            padding: 40,
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <Image
              src={Logo}
              alt="Logo"
              style={{ width: "60%", marginBottom: 8 }}
            />
            <Title level={3} style={{ margin: 0 }}>
              Nice to see you again
            </Title>
          </div>
          <Form
            name="basic"
            onFinish={onFinish}
            autoComplete="off"
            layout="vertical"
          >
            <Form.Item
              label="Email"
              name="username"
              rules={[
                { required: true, message: "Vui lòng nhập email" },
                { type: "email", message: "Email không hợp lệ" },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Mật Khẩu"
              name="password"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
            >
              <Input.Password />
            </Form.Item>
            <Form.Item>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Checkbox>Nhớ mật khẩu</Checkbox>
                <Button
                  type="link"
                  onClick={() => setIsModalOpen(true)}
                  style={{ padding: 0 }}
                >
                  Quên Mật Khẩu?
                </Button>
              </div>
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                Đăng Nhập
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: "center", marginTop: 16 }}>
            <Text>Bạn chưa có tài khoản? </Text>
            <Link href="/auths/register">Đăng kí</Link>
          </div>
        </div>
        <ModalChangePass
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
        />
        <ToastContainer position="top-right" autoClose={3000} />
      </Col>
    </Row>
  );
};

export default Login;
