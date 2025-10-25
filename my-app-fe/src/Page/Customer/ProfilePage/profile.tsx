"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Button,
  Input,
  Form,
  Modal,
  Card,
  Avatar,
  Typography,
  Space,
} from "antd";
import { GetUserOne, handleUpdateUserAction } from "@/utils/action";
import { toast } from "react-toastify";
import { UserOutlined } from "@ant-design/icons";
import ModalChangePass from "@/componemt/AuthComponent/modal.changepass";

const { Title, Text } = Typography;

const Profile = () => {
  const { data: session } = useSession();
  const [editMode, setEditMode] = useState(false);
  const [showChangePass, setShowChangePass] = useState(false);
  const [form] = Form.useForm();
  const [isUser, setUser] = useState<any>(null);

  const idUser = session?.user._id;

  useEffect(() => {
    if (idUser) {
      fetchUser();
    }
  }, [idUser]);

  const fetchUser = async () => {
    const res = await GetUserOne(idUser);
    setUser(res);
  };

  const handleEdit = async (values: any) => {
    const res = await handleUpdateUserAction(values);
    if (res) {
      toast.success("Cập nhập thông tin thành công");
    } else {
      toast.error("Cập nhập thông tin thất bại");
    }
    setEditMode(false);
  };

  return (
    <div
      style={{
        minHeight: "50vh", // chiếm hết chiều cao màn hình
        display: "flex",
        justifyContent: "center", // căn giữa ngang
        alignItems: "center", // căn giữa dọc
        background: "#f9f9f9", // nền nhẹ cho đẹp (có thể bỏ)
        padding: 20,
      }}
    >
      <Card
        style={{
          width: 500,
          borderRadius: 16,
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        }}
      >
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <Space
            align="center"
            style={{ justifyContent: "center", width: "100%" }}
          >
            <Avatar size={80} icon={<UserOutlined />} />
          </Space>

          <Title level={3} style={{ textAlign: "center", marginBottom: 0 }}>
            Thông tin cá nhân
          </Title>

          {!editMode ? (
            <div style={{ lineHeight: "2", textAlign: "center" }}>
              <p>
                <Text strong>Email:</Text> {session?.user?.email}
              </p>
              <p>
                <Text strong>Tên:</Text> {isUser?.data?.name}
              </p>
              <p>
                <Text strong>Địa chỉ:</Text> {isUser?.data?.address}
              </p>
              <p>
                <Text strong>Số điện thoại:</Text> {isUser?.data?.phone}
              </p>

              <Space style={{ marginTop: 16 }}>
                <Button type="primary" onClick={() => setEditMode(true)}>
                  ✏️ Chỉnh sửa
                </Button>
                <Button danger onClick={() => setShowChangePass(true)}>
                  🔑 Đổi mật khẩu
                </Button>
              </Space>
            </div>
          ) : (
            <Form
              form={form}
              initialValues={isUser?.data}
              onFinish={handleEdit}
              layout="vertical"
            >
              <Form.Item name="_id" hidden>
                <Input />
              </Form.Item>
              <Form.Item
                label="Tên"
                name="name"
                rules={[{ required: true, message: "Vui lòng nhập tên" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item label="Địa chỉ" name="address">
                <Input />
              </Form.Item>
              <Form.Item label="Số điện thoại" name="phone">
                <Input />
              </Form.Item>

              <Space>
                <Button htmlType="submit" type="primary">
                  💾 Lưu
                </Button>
                <Button onClick={() => setEditMode(false)}>❌ Hủy</Button>
              </Space>
            </Form>
          )}
        </Space>
      </Card>

      {/* Modal đổi mật khẩu giữ nguyên */}
      <Modal
        open={showChangePass}
        onCancel={() => setShowChangePass(false)}
        title="🔑 Đổi mật khẩu"
        footer={null}
      >
        <Form
          layout="vertical"
          onFinish={(values) => {
            setShowChangePass(false);
          }}
        >
          <Form.Item
            label="Mật khẩu cũ"
            name="oldPassword"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu cũ" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            label="Mật khẩu mới"
            name="newPassword"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu mới" }]}
          >
            <Input.Password />
          </Form.Item>
          <Button htmlType="submit" type="primary" block>
            Đổi mật khẩu
          </Button>
        </Form>
      </Modal>
      <ModalChangePass
        isModalOpen={showChangePass}
        setIsModalOpen={setShowChangePass}
      />
    </div>
  );
};

export default Profile;
