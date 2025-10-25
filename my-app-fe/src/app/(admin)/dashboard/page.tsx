import { auth } from "@/auth";
import AdminCard from "@/componemt/AdminComponents/Staticstic/admin.card";
import { sendRequest } from "@/utils/api";
import { Layout } from "antd";

const DashBoardPage = async () => {
  const session = await auth();
  const res = await sendRequest<IBackendRes<any>>({
    url: `${process.env.NEXT_PUBLIC_BE_URL}/order`,
    method: "GET",
    headers: {
      Authorization: `Bearer ${session?.user?.access_token}`,
    },
  });
  return (
    <>
      <AdminCard info={res?.data} />
    </>
  );
};
export default DashBoardPage;
