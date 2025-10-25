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
  Upload,
  Button,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { getCategoriList, hanldeCreateProductAction } from "@/utils/action";
import { RcFile } from "antd/es/upload";
interface IProps {
  isCreateOpen: boolean;
  setIsCreateOpen: (isOpen: boolean) => void;
}

const ProductCreate = (props: IProps) => {
  const { isCreateOpen, setIsCreateOpen } = props;
  const [categories, setCategories] = useState([]);
  const [file, setFile] = useState<File | null>(null);
  const [form] = Form.useForm();

  const fetchCategories = async () => {
    const res = await getCategoriList();
    const categoryList = res?.data?.result || []; 
    setCategories(categoryList);
  };
  const handleCloseCreateModal = () => {
    form.resetFields();
    setIsCreateOpen(false);
  };
  const onFinish = async (values: any) => {
    try {
      if (!file) {
        toast.error("Please upload image!");
      }

      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("price", values.price);
      formData.append("categori", values.categori);
      formData.append("description", values.description);
      formData.append("image", file as File);
      formData.append("quantity", values.quantity);
      const res = await hanldeCreateProductAction(formData);

      if (res.statusCode) {
        toast.success("Thêm sản phẩm thành công")
        handleCloseCreateModal();
      } else {
        toast.error("Thêm sản phẩm thất bại")
      }
    } catch (error) {}
  };
  useEffect(() => {
    fetchCategories();
  }, []);
  return (
    <>
      <Modal
        title="Thêm mới sản phẩm"
        open={isCreateOpen}
        onOk={() => form.submit()}
        onCancel={() => handleCloseCreateModal()}
        maskClosable={false}
      >
        <Form name="basic" onFinish={onFinish} layout="vertical" form={form}>
          <Row gutter={[15, 15]}>
            <Col span={24} md={12}>
              <Form.Item
                label="Tên sản phẩm"
                name="name"
                rules={[{message: "Please input your name!" }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={24} md={12}>
              <Form.Item
                label="Giá"
                name="price"
                rules={[
                  {message: "Please input your price!" },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>

            <Col span={24} md={12}>
              <Form.Item
                label="Danh mục"
                name="categori"
                rules={[
                  {message: "Please input your categori!" },
                ]}
              >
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
              <Form.Item
                label="Số lượng"
                name="quantity"
                rules={[{ message: "Please input your quantity!" }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={24} md={24}>
              <Form.Item
                label="Chi tiết"
                name="description"
                rules={[{ message: "Please input your description!" }]}
              >
                <Input.TextArea rows={4} />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item label="Hình ảnh" name="image">
                <Upload
                  name="image"
                  listType="picture"
                  maxCount={1}
                  beforeUpload={(file) => {
                    setFile(file);
                    return false;
                  }}
                >
                  <Button icon={<UploadOutlined />}>Upload Image</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default ProductCreate;
