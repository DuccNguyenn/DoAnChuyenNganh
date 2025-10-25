import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Modal,
  Input,
  Form,
  Row,
  Col,
  message,
  notification,
  Select,
  Button,
} from "antd";
import {
  getCategoriList,
  handleUpdateCategoriAction,
  handleUpdateProductAction,
} from "@/utils/action";

interface IProps {
  isUpdateOpen: boolean;
  setIsUpdateOpen: (isOpen: boolean) => void;
  dataUpdate: any;
  setDataUpdate: any;
}

const ProductUpdate = (props: IProps) => {
  const { isUpdateOpen, setIsUpdateOpen, dataUpdate, setDataUpdate } = props;
  const [categories, setCategories] = useState([]);
  const [form] = Form.useForm();

  const fetchCategories = async () => {
    const res = await getCategoriList();
    const categoryList = res?.data?.result || []; 
    setCategories(categoryList);
  };

  useEffect(() => {
    if (dataUpdate) {
      form.setFieldsValue({
        name: dataUpdate?.name,
        price: dataUpdate?.price,
        categori: dataUpdate?.categori,
        description: dataUpdate?.description,
        quantity: dataUpdate?.quantity,
      });
    }
  }, [dataUpdate]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCloseUpdateModal = () => {
    form.resetFields();
    setIsUpdateOpen(false);
  };

  const onFinish = async (values: any) => {
    try {
      const updateData = {
        _id: dataUpdate?._id,
        name: values.name,
        price: values.price,
        categori: values.categori._id || values.categori,
        description: values.description,
        quantity: values.quantity,
      };

      if (dataUpdate) {
        const res = await handleUpdateProductAction(updateData);
        if (res.statusCode) {
          handleCloseUpdateModal();
          setDataUpdate(null);
          toast.success("Cập nhập thành công");
        } else {
          toast.error("Cập nhập thất bại vui lòng kiểm tra lại thông tin");
        }
      }
    } catch (error) {
      toast.error("An error occurred while updating product!");
    }
  };

  return (
    <>
      <Modal
        title=" Sửa Sản phẩm"
        open={isUpdateOpen}
        onOk={() => form.submit()}
        onCancel={() => handleCloseUpdateModal()}
        maskClosable={false}
      >
        <Form name="basic" onFinish={onFinish} layout="vertical" form={form}>
          <Row gutter={[15, 15]}>
            <Col span={24} md={12}>
              <Form.Item
                label="Tên sản phẩm"
                name="name"
                rules={[{message: "Vui lòng nhập tên" }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={24} md={12}>
              <Form.Item label="Giá" name="price" rules={[{message: "Vui lòng giá" }]}>
                <Input />
              </Form.Item>
            </Col>

            <Col span={24} md={12}>
              <Form.Item label="Danh mục" name="categori">
                <Select placeholder="Select a category">
                  {categories?.map((cat: any) => (
                    <Select.Option key={cat._id} value={cat._id}>
                      {cat.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={24} md={12}>
              <Form.Item label="Số lượng" name="quantity">
                <Input />
              </Form.Item>
            </Col>
            <Col span={24} md={24}>
              <Form.Item label="Thông tin" name="description">
                <Input.TextArea rows={4} />
              </Form.Item>
            </Col>

            <Col span={24}>
              <div style={{ marginBottom: 16 }}>
                <div
                  style={{ marginBottom: 8, fontWeight: 500, color: "#999" }}
                >
                  Note: Image update is not supported in this version
                </div>
              </div>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default ProductUpdate;
