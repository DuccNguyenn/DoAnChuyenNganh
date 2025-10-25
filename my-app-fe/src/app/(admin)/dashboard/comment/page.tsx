import { auth } from "@/auth";
import CommentTable from "@/componemt/AdminComponents/Comment/comment.table";
import { sendRequest } from "@/utils/api";
import next from "next";
import React from "react";

const ManagerComment = async () => {
  const session = await auth();

  const res = await sendRequest<IBackendRes<any>>({
    url: `${process.env.NEXT_PUBLIC_BE_URL}/comments`,
    method: "GET",
    headers: {
      Authorization: `Bearer ${session?.user?.access_token}`,
    },
    nextOption: {
        next: {tags: ["list-comments"]}
    }
  });
  return (
    <>
        <CommentTable comments= {res?.data}/>
    </>
  );
};

export default ManagerComment;
