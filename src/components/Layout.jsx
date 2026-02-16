// Layout.jsx
import { Outlet, useLocation } from "react-router-dom";
import UnityPlayer from "./UnityPlayer";

export default function Layout() {
  const location = useLocation();
  const showUnity = location.pathname === "/camera"; // only visible on /unity

  return (
    <div className="app">
      {/* Unity stays mounted*/}
      <UnityPlayer visible={showUnity} />

      {/* Child routes render here */}
      <Outlet />
    </div>
  );
}
