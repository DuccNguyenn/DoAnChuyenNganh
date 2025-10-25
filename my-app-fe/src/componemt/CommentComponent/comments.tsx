import React, { useEffect, useState } from "react";
import { Button, Input, List, Avatar, message } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { getSocket, initializeSocket } from "@/utils/socket";
import { useSession } from "next-auth/react";
import "./coments.scss";
import { toast } from "react-toastify";

interface User {
  _id: string;
  name: string;
  email: string;
}

interface Product {
  _id: string;
  name: string;
}

interface Comment {
  _id: string;
  content: string;
  productId: Product;
  userId: User;
  createdAt: string;
  updatedAt: string;
}

interface CommentResponse {
  statusCode: number;
  message: string;
  data: Comment[];
}

interface IProps {
  Idproduct: any;
}

const CommentsComponent = (props: IProps) => {
  const { Idproduct } = props;
  const { data: session, status } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState<string>("");
  const socket = getSocket();

  useEffect(() => {
    const handleConnect = () => {
      setIsSocketConnected(true);
    };

    const handleConnectError = (error: any) => {
      setIsSocketConnected(false);
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("disconnect", handleDisconnect);

    if (socket.connected) {
      setIsSocketConnected(true);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("disconnect", handleDisconnect);
    };
  }, []);

  useEffect(() => {
    if (!isSocketConnected) {
      return;
    }

    socket.emit("joinProductRoom", Idproduct);

    socket.on("getComment", (response: CommentResponse) => {
      if (response?.data && Array.isArray(response.data)) {
        setComments(response.data);
      } else {
        setComments([]);
      }
    });

    socket.on("newComment", (comment: Comment) => {
      if (comment) {
        setComments((prev) => [...prev, comment]);
      }
    });

    socket.on("commentUpdate", (updatedComment: Comment) => {
      if (updatedComment) {
        setComments((prev) =>
          prev.map((comment) =>
            comment._id === updatedComment._id ? updatedComment : comment
          )
        );
      }
    });

    socket.on("commentDelete", (deletedCommentId: string) => {
      if (deletedCommentId) {
        setComments((prev) =>
          prev.filter((comment) => comment._id !== deletedCommentId)
        );
      }
    });

    socket.on("error", (error: { message: string }) => {
      console.error("Socket error:", error);
      toast.error(error.message);
    });

    socket.emit("getComment", Idproduct, (error: any) => {
      if (error) {
        console.error("Error getting comments:", error);
        setComments([]);
      }
    });

    return () => {
      if (isSocketConnected) {
        socket.emit("leaveProductRoom", Idproduct);
      }
      socket.off("getComment");
      socket.off("newComment");
      socket.off("commentUpdate");
      socket.off("commentDelete");
      socket.off("error");
    };
  }, [Idproduct, isSocketConnected]);

  const handleSubmitComment = () => {
    if (!isSocketConnected) {
      toast.error("Đang kết nối, vui lòng thử lại sau");
      return;
    }

    if (!session?.user) {
      toast.error("Vui lòng đăng nhập để bình luận");
      return;
    }

    if (!newComment.trim()) {
      toast.error("Vui lòng nhập nội dung bình luận");
      return;
    }

    const commentData = {
      content: newComment,
      productId: Idproduct,
      userId: session.user._id,
    };

    socket.emit("createComment", commentData);
    setNewComment("");
  };

  const handleDeleteComment = (commentId: string) => {
    if (!isSocketConnected) {
      toast.error("Đang kết nối, vui lòng thử lại sau");
      return;
    }
    if (!session?.user) {
      toast.error("Vui lòng đăng nhập để xóa bình luận");
      return;
    }
    socket.emit("deleteComment", commentId);

    socket.emit("getComment", Idproduct);
  };

  const handleUpdateComment = () => {
    if (!isSocketConnected) {
      toast.error("Đang kết nối, vui lòng thử lại sau");
      return;
    }
    if (!editingCommentId || !editingContent.trim()) {
      toast.error("Nội dung không được để trống");
      return;
    }

    socket.emit("updateComment", {
      _id: editingCommentId,
      content: editingContent,
    });

    setEditingCommentId(null);
    setEditingContent("");
    socket.emit("getComment", Idproduct);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  console.log(comments);

  return (
    <>
      <div className="comment-section">
        <h1>Bình luận</h1>
        {!isSocketConnected && (
          <div style={{ color: "orange", marginBottom: "10px" }}>
            Đang kết nối...
          </div>
        )}
        {session?.user && (
          <div className="comment-input">
            <Input.TextArea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Viết bình luận của bạn..."
              rows={4}
              disabled={!isSocketConnected}
            />
            <Button
              type="primary"
              onClick={handleSubmitComment}
              disabled={!isSocketConnected}
            >
              Gửi bình luận
            </Button>
          </div>
        )}
        <List
          className="comment-list"
          itemLayout="horizontal"
          dataSource={comments || []}
          renderItem={(comment) => {
            const isEditing = editingCommentId === comment._id;
            const isOwner = session?.user?._id === comment.userId._id;

            return isEditing ? (
              <List.Item
                actions={
                  isOwner
                    ? [
                        <Button
                          key="save"
                          type="primary"
                          onClick={handleUpdateComment}
                        >
                          Lưu
                        </Button>,
                        <Button
                          key="cancel"
                          onClick={() => setEditingCommentId(null)}
                        >
                          Hủy
                        </Button>,
                      ]
                    : []
                }
              >
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Avatar
                    icon={<UserOutlined />}
                    style={{ marginRight: "16px" }}
                  />
                  <Input.TextArea
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                    rows={2}
                  />
                </div>
              </List.Item>
            ) : (
              <List.Item
                actions={
                  isOwner
                    ? [
                        <Button
                          key="edit"
                          onClick={() => {
                            setEditingCommentId(comment._id);
                            setEditingContent(comment.content);
                          }}
                        >
                          Sửa
                        </Button>,
                        <Button
                          key="delete"
                          danger
                          onClick={() => handleDeleteComment(comment._id)}
                          disabled={!isSocketConnected}
                        >
                          Xóa
                        </Button>,
                      ]
                    : []
                }
              >
                <List.Item.Meta
                  avatar={<Avatar icon={<UserOutlined />} />}
                  title={comment.userId.name}
                  description={
                    <div>
                      <div>{comment.content}</div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#999",
                          marginTop: "4px",
                        }}
                      >
                        {comment.userId.email} • {formatDate(comment.createdAt)}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            );
          }}
        />
      </div>
    </>
  );
};

export default CommentsComponent;
