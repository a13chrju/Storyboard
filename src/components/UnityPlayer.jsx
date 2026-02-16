// UnityPlayer.jsx
import { useEffect } from "react";
import Storyboard from "./Storyboard";
import { useNavigate } from 'react-router-dom';
import { Home, Film } from 'lucide-react';

const HEADER_OFFSET_PX = 60;
const SIDEBAR_WIDTH_PX = 56;

// Initialize the global function if it doesn't exist
if (typeof window !== 'undefined' && !window.receiveFrameFromUnity) {
  window.receiveFrameFromUnity = function(base64png) {
    const src = "data:image/png;base64," + base64png;
    const existing = JSON.parse(localStorage.getItem("frames") || "[]");
    const plan = localStorage.getItem("subscriptionPlan") || "free";
    if (plan === "free" && existing.length >= 3) return;
    existing.push({
      id: Date.now(),
      title: "Untitled Frame",
      image_path: src,
      orderIndex: existing.length,
      actors: [],
      notes: "",
      shotType: ""
    });
    localStorage.setItem("frames", JSON.stringify(existing));
    console.log("Frame saved to localStorage:", src.substring(0, 50) + "...");
  };
}

export default function UnityPlayer({ visible }) {
  useEffect(() => {
    // Ensure the function is still available on window
    window.receiveFrameFromUnity = function(base64png) {
      const src = "data:image/png;base64," + base64png;
      const existing = JSON.parse(localStorage.getItem("frames") || "[]");
      const plan = localStorage.getItem("subscriptionPlan") || "free";
      if (plan === "free" && existing.length >= 3) return;
      existing.push({
        id: Date.now(),
        title: "Untitled Frame",
        image_path: src,
        orderIndex: existing.length,
        actors: [],
        notes: "",
        shotType: ""
      });
      localStorage.setItem("frames", JSON.stringify(existing));
      console.log("Frame saved to localStorage:", src.substring(0, 50) + "...");
    };
  }, []);

  /*useEffect(() => {
    if (!window.unityInstance) {
      const script = document.createElement("script");
      script.src = "/unity/Build/Render.loader.js";
      script.onload = () => {
        window.createUnityInstance(
          document.querySelector("#unity-canvas"),
          {
            dataUrl: "/unity/Build/Render.data",
            frameworkUrl: "/unity/Build/Render.framework.js",
            codeUrl: "/unity/Build/Render.wasm",
          }
        ).then(instance => {
          window.unityInstance = instance;
        });
      };
      document.body.appendChild(script);
    }
  }, []);*/

 return ( 
 <iframe src="/unity/index.html" 
  style={{
    position: "fixed",
    top: `${HEADER_OFFSET_PX}px`,
    left: `${SIDEBAR_WIDTH_PX}px`,
    width: `calc(100vw - ${SIDEBAR_WIDTH_PX}px)`,
    height: `calc(100vh - ${HEADER_OFFSET_PX}px)`,
    border: "none",
    visibility: visible ? "visible" : "hidden",
    pointerEvents: visible ? "auto" : "none",
    zIndex: visible ? 10 : -1
  }} 
  /> );
}
