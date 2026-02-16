import { useNavigate } from 'react-router-dom';
import { Home, Film } from 'lucide-react';
import { useEffect, useState } from 'react';
import Header from './Header';
import Sidebar from './SideBar';

export default function Storyboard({ currentPage, setCurrentPage }) {
  const navigate = useNavigate();

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">
      {/* Header */}
      <Header alternativebtn={true}/>
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Main Content Area - WebGL Container 
      <main className="flex-1 flex items-center justify-center p-4">
        <div id="unity-player"></div>
        <div className="w-full h-full max-w-[1920px] max-h-[1080px] bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800">
          {/* This is where your Unity WebGL build will be embedded 
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <Film className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h2 className="text-2xl mb-2">Unity WebGL Build</h2>
              <p className="text-gray-400 mb-6">
                Insert your Unity WebGL build here
              </p>
              <div style={{ width: "960px", height: "600px" }}>
                {/*<canvas id="unity-canvas" width="960" height="600"></canvas>
              </div>
              <div className="text-sm text-gray-500 max-w-md mx-auto">
                <p className="mb-2">To embed your Unity build:</p>
                <ol className="text-left space-y-1">
                  <li>1. Export your Unity project as WebGL</li>
                  <li>2. Add the Unity loader script to index.html</li>
                  <li>3. Replace this placeholder with the Unity container</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Toolbar
      <footer className="bg-zinc-900 border-t border-zinc-800 px-8 py-3">
        <div className="flex items-center justify-between text-sm text-gray-400">
          <div>Ready to create</div>
          <div>WebGL Storyboard Tool</div>
        </div>
      </footer> */}
    </div>
  );
}
