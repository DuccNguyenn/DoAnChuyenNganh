"use client";
import React from "react";
import type { FormProps } from "antd";
import { Button, Form, Input, Typography } from "antd";
import Link from "next/link";
import { sendRequest } from "@/utils/api";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Logo from "@/img/logo.png";
import Image from "next/image";
import "./login.scss";

const { Title, Text } = Typography;

const Register = () => {
  type FieldType = {
    username?: string;
    password?: string;
    email?: string;
  };
  const router = useRouter();

  const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
    const { username, password, email } = values;
    const res = await sendRequest<IBackendRes<any>>({
      url: `${process.env.NEXT_PUBLIC_BE_URL}/auths/register`,
      method: "POST",
      body: {
        username,
        password,
        email,
      },
    });
    if (res?.data) {
      toast.success("Đăng ký thành công", {
        position: "top-right",
        autoClose: 3000,
      });

      router.push(`/verify/${res?.data?._id}`);
    } else {
      toast.success(res.error, {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };

  const onFinishFailed: FormProps<FieldType>["onFinishFailed"] = (
    errorInfo
  ) => {
    console.log("Failed:", errorInfo);
  };

  return (
    <div className="auth-page auth-register">
      <div className="auth-card">
        <div className="auth-card_header">
          <Image src={Logo} alt="Logo" className="auth-logo" />
          <Title level={3} className="auth-title">
            Tạo tài khoản mới
          </Title>
          <Text className="auth-subtitle">
            Đăng ký để lưu thông tin và theo dõi lịch sử đơn hàng của bạn.
          </Text>
        </div>
        <Form
          name="register-form"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          className="auth-form"
        >
          <Form.Item
            label="Email"
            name="email"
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

          <Form.Item
            label="Tên"
            name="name"
            rules={[{ required: true, message: "Vui lòng nhập tên" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Đăng ký
            </Button>
          </Form.Item>
        </Form>

        <div className="auth-switch">
          <Text>Đã có tài khoản? </Text>
          <Link href="/auths/login">Đăng nhập</Link>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default Register;
