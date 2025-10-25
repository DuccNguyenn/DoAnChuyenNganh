import { Col, Form, Input, Modal, Row } from "antd";
import React, { useEffect } from "react";

interface IProps {
  isCheck: boolean;
  setIsCheck: (isOpen: boolean) => void;
  dataCheck: any;
  setDataCheck: any;
}
const CheckOrder = (props: IProps) => {
  const { isCheck, setIsCheck, dataCheck, setDataCheck } = props;
  const [form] = Form.useForm();
  const handleOk = () => {};
  const handleCancel = () => {
    form.resetFields();
    setIsCheck(false);
  };
  console.log(dataCheck);
  const onFinish = () => {};
  useEffect(() => {
    if (dataCheck) {
      form.setFieldsValue({
        _id: dataCheck?._id,
        name: dataCheck?.name,
        email: dataCheck?.email,
        nameProduct: dataCheck?.nameproduct,
        price: dataCheck?.price,
        methodName: dataCheck?.methodName,
        quantity: dataCheck?.quantity,
        status: dataCheck?.status,
      });
    }
  }, [dataCheck]);
  return (
    <>
      <Modal
        title="Xem đơn hàng"
        closable={{ "aria-label": "Custom Close Button" }}
        open={isCheck}
        onOk={() => form.submit()}
        onCancel={handleCancel}
      >
        <Form name="basic" onFinish={onFinish} layout="vertical" form={form}>
          <Row gutter={[15, 15]}>
            <Col span={24} md={12}>
              <Form.Item label="Mã đơn hàng" name="_id">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={24} md={12}>
              <Form.Item label="Tên khách hàng" name="name">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={24} md={12}>
              <Form.Item label="Email" name="email">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={24} md={12}>
              <Form.Item label="Sản phẩm" name="nameProduct">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={24} md={12}>
              <Form.Item label="Giá" name="price">
                <Input disabled />
              </Form.Item>
            </Col>

            <Col span={24} md={12}>
              <Form.Item label="Phương thức thanh toán" name="methodName">
                <Input disabled />
              </Form.Item>
            </Col>

            <Col span={24} md={12}>
              <Form.Item label="Số lượng" name="quantity">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={24} md={12}>
              <Form.Item label="Trạng thái" name="status">
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default CheckOrder;
