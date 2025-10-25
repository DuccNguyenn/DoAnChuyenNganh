"use client";
import Header from "@/componemt/HeaderConponemt/header";
import Footer from "@/componemt/FooterConponemt/footer";
import { ConfigProvider } from "antd";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import NextAuthWrapper from "@/library/next.auth.wrapper";
import { usePathname } from "next/navigation";
import { auth } from "@/auth";
import { ToastContainer } from "react-toastify";
import { SessionProvider } from "next-auth/react";
import "./globals.css";
import "./antd-override.css";
import "./font-utilities.css";
import ChatBubble from "@/componemt/ChatBot/chatbot";

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const pathname = usePathname();

  const hiddenPaths = [
    "/admin",
    "/auths/login",
    "/auths/register",
    "/dashboard",
    "/verify",
  ];

  const shouldHideLayout = hiddenPaths.some((path) =>
    pathname.startsWith(path)
  );

  return (
    <>
      <html lang="en" className="mdl-js">
        <body>
          <AntdRegistry>
            <ConfigProvider
              theme={{
                token: {
                  fontFamily:
                    "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
                },
              }}
            >
              <NextAuthWrapper>
                <SessionProvider>
                  {!shouldHideLayout && <Header />}
                  {children}
                  {<ChatBubble />}
                  {!shouldHideLayout && <Footer />}
                </SessionProvider>
              </NextAuthWrapper>
            </ConfigProvider>
          </AntdRegistry>
        </body>
      </html>
      <ToastContainer
        position="top-right"
        autoClose={1000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
      />
    </>
  );
};
export default RootLayout;
