"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Button, Input, Form, Card, Avatar, Typography, Space } from "antd";
import { GetUserOne, handleUpdateUserAction } from "@/utils/action";
import { toast } from "react-toastify";
import { UserOutlined } from "@ant-design/icons";
import ModalChangePass from "@/componemt/AuthComponent/modal.changepass";
import "./profile.scss";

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
    <div className="profile-wrapper">
      <div className="profile-card">
        <div className="profile-header">
          <Avatar size={86} icon={<UserOutlined />} />
          <div>
            <Title level={3}>Thông tin cá nhân</Title>
            <p>Cập nhật thông tin để trải nghiệm mua sắm tốt hơn.</p>
          </div>
        </div>

        {!editMode ? (
          <div className="profile-info">
            <div>
              <span>Email</span>
              <strong>{session?.user?.email || "Chưa cập nhật"}</strong>
            </div>
            <div>
              <span>Tên</span>
              <strong>{isUser?.data?.name || "Chưa cập nhật"}</strong>
            </div>
            <div>
              <span>Địa chỉ</span>
              <strong>{isUser?.data?.address || "Chưa cập nhật"}</strong>
            </div>
            <div>
              <span>Số điện thoại</span>
              <strong>{isUser?.data?.phone || "Chưa cập nhật"}</strong>
            </div>
          </div>
        ) : (
          <Form
            form={form}
            initialValues={isUser?.data}
            onFinish={handleEdit}
            layout="vertical"
            className="profile-form"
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
            <div className="profile-actions">
              <Button htmlType="submit" type="primary">
                Lưu thay đổi
              </Button>
              <Button onClick={() => setEditMode(false)}>Huỷ</Button>
            </div>
          </Form>
        )}

        {!editMode && (
          <div className="profile-buttons">
            <Button type="primary" onClick={() => setEditMode(true)}>
              Chỉnh sửa
            </Button>
            <Button danger onClick={() => setShowChangePass(true)}>
              Đổi mật khẩu
            </Button>
          </div>
        )}
      </div>

      <ModalChangePass
        isModalOpen={showChangePass}
        setIsModalOpen={setShowChangePass}
      />
    </div>
  );
};

export default Profile;
