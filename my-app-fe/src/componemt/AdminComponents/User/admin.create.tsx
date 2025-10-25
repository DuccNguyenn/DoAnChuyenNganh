import React from "react";
import { Modal, Input, Form, Row, Col, message, notification } from "antd";
import { handleCreateUserAction } from "@/utils/action";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface IProps {
  isCreateOpen: boolean;
  setIsCreateOpen: (isOpen: boolean) => void;
}

const UserCreate = (poprs: IProps) => {
  const { isCreateOpen, setIsCreateOpen } = poprs;
  const [form] = Form.useForm();

  const onFinish = async (values: any) => {
    const res = await handleCreateUserAction(values);
    if (res?.data) {
      toast.success("Tạo user thành công");
    } else {
      message.error("Tạo user thất bại vui long kiểm tra lại thông tin");
    }
    handleCloseCreateModal();
  };
  const handleCloseCreateModal = () => {
    form.resetFields();
    setIsCreateOpen(false);
  };
  return (
    <>
      <Modal
        title="Thêm mới người dùng"
        open={isCreateOpen}
        onOk={() => form.submit()}
        onCancel={() => handleCloseCreateModal()}
        maskClosable={false}
      >
        <Form name="basic" onFinish={onFinish} layout="vertical" form={form}>
          <Row gutter={[15, 15]}>
            <Col span={24}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  {  message: "Please input your email!" },
                ]}
              >
                <Input type="email" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="Password"
                name="password"
                rules={[
                  {  message: "Please input your password!" },
                ]}
              >
                <Input.Password />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="Họ và Tên"
                name="name"
                rules={[{  message: "Please input your name!" }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default UserCreate;
