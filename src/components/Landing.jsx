import { useNavigate } from 'react-router-dom';
import { Film, Clapperboard, Play, Layout, Check } from 'lucide-react';
import { useState } from 'react';
import Header from './Header';
import myVideo from '../assets/PreviewStoryboard.mp4';

export default function Landing() {
  const navigate = useNavigate();
  const [checkoutPlanLoading, setCheckoutPlanLoading] = useState(null);

  const startStripeCheckout = async (plan) => {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      alert('You need to register or login first before subscribing.');
      return;
    }

    setCheckoutPlanLoading(plan);
    try {
      const response = await fetch('http://localhost:3000/billing/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ plan }),
      });

      const data = await response.json();
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || 'Unable to start checkout');
      }

      window.location.href = data.url;
    } catch (error) {
      alert(error.message || 'Stripe checkout failed');
    } finally {
      setCheckoutPlanLoading(null);
    }
  };

  return (<> 
    <div className="min-h-screen bg-black text-white">
             
      {/* Header */}
   <Header />

      {/* Hero Section (Mobile) */}
      <section className="relative overflow-hidden lg:hidden">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-zinc-900/40 via-black to-black" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 gap-8 items-center">
            <div className="text-center">
              <h2 className="text-4xl sm:text-5xl mb-4 sm:mb-6">
                Visualize Your Story
              </h2>
              <p className="text-base sm:text-lg text-gray-300 mb-6 sm:mb-8 max-w-2xl mx-auto">
                Convenient storyboarding tool for filmmakers, directors, and creators.
                Plan every shot with speed and bring your vision to life.
              </p>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => navigate('/gallery')}
                  className="inline-flex items-center gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-gray-800 hover:bg-gray-700 rounded text-base sm:text-lg transition-colors"
                >
                  <Layout className="w-5 h-5 sm:w-6 sm:h-6" />
                  Start Storyboarding
                </button>
              </div>
            </div>

            <div className="relative w-full h-[42vh] sm:h-[52vh] overflow-hidden rounded-2xl border border-zinc-700/60 shadow-2xl">
              <video
                className="h-full w-full object-cover max-w-full"
                src={myVideo}
                autoPlay
                muted
                loop
                playsInline
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section (Desktop) */}

       {/* Hero Section */}
      <section className="relative h-screen overflow-hidden hidden lg:flex items-center justify-center">
        {/* Video as a background layer */}
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={myVideo}
          autoPlay
          muted
          loop
          playsInline
        />
        {/* High-Contrast Overlay Layer */}
  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70 z-10" />

        <div className="relative z-20 max-w-4xl mx-auto px-8 text-center">
          <h2 className="text-6xl mb-6 text-shadow-glow">
            Visualize Your Story
          </h2>
          <p className="text-xl text-white mb-8 max-w-2xl mx-auto text-shadow-glow">
            Convenient storyboarding tool for filmmakers, directors, and creators. 
            Plan every shot with Speed and bring your vision to life.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => navigate('/gallery')}
              className="inline-flex items-center gap-3 px-8 py-4 bg-gray-800 hover:bg-gray-700 rounded text-xl transition-colors"
            >
              <Layout className="w-6 h-6" />
              Start Storyboarding
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-8">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-4xl mb-16 text-center">Everything You Need to Storyboard</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-zinc-900 p-8 rounded-lg">
              <Clapperboard className="w-12 h-12 text-red-600 mb-4" />
              <h4 className="text-2xl mb-4">Scene Planning</h4>
              <p className="text-gray-400">
                Organize and structure your scenes with intuitive tools designed for filmmakers.
              </p>
            </div>
            
            <div className="bg-zinc-900 p-8 rounded-lg">
              <Film className="w-12 h-12 text-red-600 mb-4" />
              <h4 className="text-2xl mb-4">Visual Framework</h4>
              <p className="text-gray-400">
                Create detailed shot compositions and camera angles with our 3D environment.
              </p>
            </div>
            
            <div className="bg-zinc-900 p-8 rounded-lg">
              <Play className="w-12 h-12 text-red-600 mb-4" />
              <h4 className="text-2xl mb-4">Real-Time Preview</h4>
              <p className="text-gray-400">
                See your storyboard come to life instantly with our interactive WebGL engine.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 px-8 bg-zinc-900/30 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-4xl mb-16 text-center font-bold">Simple, Transparent Pricing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free Tier */}
            <div className="bg-black border border-zinc-800 p-8 rounded-2xl flex flex-col hover:border-zinc-700 transition-colors">
              <h4 className="text-xl font-semibold text-gray-300 mb-2">Free</h4>
              <div className="text-4xl font-bold mb-6">$0<span className="text-lg text-gray-500 font-normal">/mo</span></div>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> 1 Project</li>
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> 5 Frame</li>
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> 3D Character Posing</li>
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> Export to PDF</li>
              </ul>
              <button
                onClick={() => navigate('/gallery')}
                className="w-full py-3 rounded-lg border border-zinc-700 hover:bg-zinc-800 transition-colors font-medium"
              >
                Get Started
              </button>
            </div>

            {/* Pro Tier */}
            <div className="bg-zinc-900 border border-red-600/50 p-8 rounded-2xl flex flex-col relative overflow-hidden shadow-2xl shadow-red-900/10">
              <div className="absolute top-0 right-0 bg-red-600 text-white text-xs px-3 py-1 rounded-bl-lg font-medium">POPULAR</div>
              <h4 className="text-xl font-semibold text-white mb-2">Pro</h4>
              <div className="text-4xl font-bold mb-6">$12<span className="text-lg text-gray-500 font-normal">/mo</span></div>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-gray-300"><Check className="w-5 h-5 text-red-500" /> 500 Frames</li>
                <li className="flex items-center gap-3 text-gray-300"><Check className="w-5 h-5 text-red-500" /> 3D Character Posing</li>
                <li className="flex items-center gap-3 text-gray-300"><Check className="w-5 h-5 text-red-500" /> AI Image Generation</li>
                <li className="flex items-center gap-3 text-gray-300"><Check className="w-5 h-5 text-red-500" /> Advanced Export Options</li>
              </ul>
              <button
                onClick={() => startStripeCheckout('pro')}
                disabled={checkoutPlanLoading === 'pro'}
                className="w-full py-3 rounded-lg bg-red-600 hover:bg-red-700 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {checkoutPlanLoading === 'pro' ? 'Redirecting...' : 'Start Free Trial'}
              </button>
            </div>

            {/* Studio Tier */}
            <div className="bg-black border border-zinc-800 p-8 rounded-2xl flex flex-col hover:border-zinc-700 transition-colors">
              <h4 className="text-xl font-semibold text-gray-300 mb-2">Studio</h4>
              <div className="text-4xl font-bold mb-6">$49<span className="text-lg text-gray-500 font-normal">/mo</span></div>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> Everything in Pro</li>
                <li className="flex items-center gap-3 text-gray-300"><Check className="w-5 h-5 text-green-500" /> 10000 Frames</li>
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> Team Collaboration</li>
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> Priority Support</li>
                <li className="flex items-center gap-3 text-gray-400"><Check className="w-5 h-5 text-green-500" /> Custom Branding</li>
              </ul>
              <button
                onClick={() => startStripeCheckout('studio')}
                disabled={checkoutPlanLoading === 'studio'}
                className="w-full py-3 rounded-lg border border-zinc-700 hover:bg-zinc-800 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {checkoutPlanLoading === 'studio' ? 'Redirecting...' : 'Contact Sales'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 px-8">
        <div className="max-w-7xl mx-auto text-center text-gray-500">
          <p>&copy; 2025 StoryFrame. Fast and Simple Storyboarding Tool. Created by christopher Jubell</p>
        </div>
      </footer>
    </div>
  </>);
}
