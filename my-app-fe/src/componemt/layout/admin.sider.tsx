'use client'
import Layout from "antd/es/layout";
import Menu from "antd/es/menu";
import {
    AppstoreOutlined,
    CommentOutlined,
    MailOutlined,
    ProductOutlined,
    SettingOutlined,
    ShoppingOutlined,
    TeamOutlined,

} from '@ant-design/icons';
import React, { useContext } from 'react';
import { AdminContext } from "@/library/admin.context";
import type { MenuProps } from 'antd';
import Link from 'next/link'

type MenuItem = Required<MenuProps>['items'][number];
const AdminSideBar = () => {
    const { Sider } = Layout;
    const { collapseMenu } = useContext(AdminContext)!;

    const items: MenuItem[] = [

        {
            key: 'grp',
            label: 'Store Item',
            type: 'group',
            children: [
                {
                    key: "dashboard",
                    label: <Link style={{textDecoration: "none"}} href={"/dashboard"}>Dashboard</Link>,
                    icon: <AppstoreOutlined />,
                },
                {
                    key: "users",
                    label: <Link style={{textDecoration: "none"}}  href={"/dashboard/user"}>Người Dùng</Link>,
                    icon: <TeamOutlined />,
                },
                {
                    key: 'products',
                    label: <Link style={{textDecoration: "none"}} href={"/dashboard/product"}>Sản Phẩm</Link>,
                    icon: <ProductOutlined />
                },
                {
                    key: 'categoris',
                    label: <Link style={{textDecoration: "none"}} href={"/dashboard/categori"}>Danh Mục</Link>,
                    icon: <ProductOutlined />
                },
                {
                    key: 'order',
                    label: <Link style={{textDecoration: "none"}} href={"/dashboard/order"}>Đơn Hàng</Link>,
                    icon: <ShoppingOutlined />
                },
                // {
                //     key: 'comment',
                //     label: <Link style={{textDecoration: "none"}} href={"/dashboard/comment"}>Manager Comment</Link>,
                //     icon: <CommentOutlined />
                // },
                {
                    type: 'divider',
                },
                
            ],
        },
    ];

    return (
        <Sider
            collapsed={collapseMenu}
            
        >

            <Menu
                mode="inline"
                defaultSelectedKeys={['dashboard']}
                items={items}
                style={{ height: '100%', }}
            />
        </Sider>
    )
}

export default AdminSideBar;