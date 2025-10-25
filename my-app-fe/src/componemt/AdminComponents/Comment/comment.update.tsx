import { handleUpdateCommentAction } from "@/utils/action";
import { Col, Form, Input, Modal, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import React, { useEffect } from "react";
import { toast } from "react-toastify";
interface IProps {
  isUpdateOpen: boolean;
  setIsUpdateOpen: (v: boolean) => void;
  dataUpdate: any;
  setDataUpdate: any;
}
const CommentUpdate = (props: IProps) => {
  const { isUpdateOpen, setIsUpdateOpen, dataUpdate, setDataUpdate } = props;
  const [form] = Form.useForm();
  useEffect(() => {
    if (dataUpdate) {
      form.setFieldsValue({
        content: dataUpdate?.content,
      });
    }
  }, [dataUpdate]);

  const handleCloseUpdateModal = () => {
    form.resetFields();
    setIsUpdateOpen(false);
    setDataUpdate(null);
  };

  const onFinish = async (values: any) => {
    if (dataUpdate) {
      const { content } = values;
      const res = await handleUpdateCommentAction({
        _id: dataUpdate?._id,
        content,
      });
      if (res?.data) {
        handleCloseUpdateModal();
        toast.success("Cập nhập bình luận thành công");
      } else {
        toast.error("Cập nhập bình luận thất bại");
      }
    }
  };

  return (
    <>
      <Modal
        title="Update a Comment"
        open={isUpdateOpen}
        onOk={() => form.submit()}
        onCancel={() => handleCloseUpdateModal()}
        maskClosable={false}
      >
        <Form onFinish={onFinish} layout="vertical" form={form}>
          <Row gutter={[15, 15]}>
            <Col span={24} md={24}>
              <Form.Item label="Bình luận" name="content">
                <TextArea />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default CommentUpdate;
