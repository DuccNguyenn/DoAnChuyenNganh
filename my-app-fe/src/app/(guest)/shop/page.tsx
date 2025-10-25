import ShopPage from "@/Page/Customer/ShopPage/shop";
import { sendRequest } from "@/utils/api";
import { ConfigProvider } from "antd";
import React from "react";

const page = async () => {
  const res = await sendRequest<IBackendRes<any>>({
    url: `${process.env.NEXT_PUBLIC_BE_URL}/products`,
    method: "GET",
  });
  const products = res?.data?.result || [];
  return (
    <>
      <ConfigProvider
        theme={{
          components: {
            Menu: {
              darkItemSelectedBg: "#fffff",
              itemSelectedColor: "black",
              itemSelectedBg: "none",
            },
          },
        }}
      >
        <ShopPage products={products} />
      </ConfigProvider>
    </>
  );
};

export default page;
