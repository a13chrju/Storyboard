import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './components/Landing';
import Storyboard from './components/Storyboard';
import Gallery from './components/Gallery';
import Editor from './components/Editor';
import LayerEditor from "./components/LayerEditor";
import Layout from "./components/Layout";
import { useState } from 'react';

function App() {
  const [currentPage, setCurrentPage] = useState('storyboard'); 

  return (
    <Router>
     {/*<div className="p-4 bg-emerald-500 text-white text-center font-bold">TAILWIND TEST BANNER</div>*/}
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/gallery" element={<Gallery editor={false} />} />
          <Route path="/camera" element={<Storyboard currentPage={currentPage} setCurrentPage={setCurrentPage}  />} /> {/* Unity is shown via Layout */}
          <Route path="/ai" element={<Gallery editor={false} />} />
          <Route path="/editor" element={<Editor editor={true} />} />
          <Route path="/editor/:frameId" element={<LayerEditor editor={true}/>} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

