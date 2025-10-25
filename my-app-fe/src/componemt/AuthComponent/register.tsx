"use client";
import React from "react";
import type { FormProps } from "antd";
import { Button, Col, Form, Input, Row, Typography } from "antd";
import Link from "next/link";
import { sendRequest } from "@/utils/api";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Logo from "@/img/logo.png";
import Image from "next/image";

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
    <Row style={{ minHeight: "100vh", margin: 0 }}>
      <Col
        xs={24}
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
            maxWidth: 500,
            padding: 60,
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <Image
              src={Logo}
              alt="Logo"
              style={{ width: "60%", marginBottom: 8 }}
            />
            <Title level={3} style={{ margin: 0 }}>
              Tạo tài khoản mới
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
              name="email"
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

            <Form.Item
              label="Tên"
              name="name"
              rules={[{ required: true, message: "Vui lòng nhập tên" }]}
            >
              <Input />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                Đăng Ký
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: "center", marginTop: 16 }}>
            <Text>Đã có tài khoản? </Text>
            <Link href="/auths/login">Đăng nhập</Link>
          </div>
        </div>
      </Col>
    </Row>
  );
};

export default Register;
