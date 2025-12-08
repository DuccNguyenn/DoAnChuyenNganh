"use client";
import React, { useState } from "react";
import type { FormProps } from "antd";
import "./login.scss";
import { Button, Checkbox, Form, Input, Typography, notification } from "antd";
import Link from "next/link";
import Logo from "@/img/logo.png";
import { getSession } from "next-auth/react";
import { authenticate } from "@/utils/action";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ModalChangePass from "./modal.changepass";
import Image from "next/image";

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
    <div className="auth-page auth-login">
      <div className="auth-card">
        <div className="auth-card_header">
          <Image src={Logo} alt="Logo" className="auth-logo" />
          <Title level={3} className="auth-title">
            Chào mừng bạn quay lại
          </Title>
          <Text className="auth-subtitle">
            Đăng nhập để tiếp tục mua sắm và quản lý đơn hàng của bạn.
          </Text>
        </div>
        <Form
          name="login-form"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          className="auth-form"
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
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <div className="auth-form_footer">
              <Checkbox>Nhớ tài khoản</Checkbox>
              <Button type="link" onClick={() => setIsModalOpen(true)}>
                Quên mật khẩu?
              </Button>
            </div>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>
        <div className="auth-switch">
          <Text>Bạn chưa có tài khoản? </Text>
          <Link href="/auths/register">Đăng ký</Link>
        </div>
      </div>
      <ModalChangePass
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
      />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default Login;
