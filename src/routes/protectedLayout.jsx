import { pb } from "@/utils/pocketbase";
import { Navigate, Outlet } from "react-router-dom";

export const ProtectedRoute = () => {
    const isValid = pb?.authStore?.isValid;
    const record = pb?.authStore?.record;    
    
    if (!isValid) {
        return <Navigate to="/home" replace />;
    }

    if (record?.role === 'users' && (record?.status !== 'verified')) {
        if (window.location.pathname !== '/verification') {
        return <Navigate to="/verification" replace />;
        }
    }
    return <Outlet />;
};