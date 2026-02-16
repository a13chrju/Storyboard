import React, { useEffect, useState } from 'react';
import { Camera, Layout, Settings, HelpCircle, X, Check, Crown, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';

const SIDEBAR_ONBOARDING_PREF_KEY = 'sidebarOnboardingPreference';
const SIDEBAR_ONBOARDING_STEP_KEY = 'sidebarOnboardingStep';
const GALLERY_EDIT_ONBOARDING_SEEN_KEY = 'galleryEditOnboardingSeen';

const Sidebar = (props) => {
  const { currentPage, setCurrentPage } = props;
  const location = useLocation();
  const navigate = useNavigate();
  const isCameraRoute = location.pathname === '/camera';
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(() => localStorage.getItem('subscriptionPlan') || 'free');
  const [currentPlan, setCurrentPlan] = useState(() => localStorage.getItem('subscriptionPlan') || 'free');
  const [planMessage, setPlanMessage] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);

  const onboardingSteps = [
    {
      id: 'camera',
      title: 'Start Here: Camera',
      message: 'Click the Camera tab to capture a scene first, then edit it later in Storyboard.',
    },
    {
      id: 'gallery',
      title: 'Step 2: Storyboard',
      message: 'Open Storyboard to review and organize your captured frames.',
    },
    {
      id: 'ai',
      title: 'Step 3: AI',
      message: 'Use AI document to Frames when you want auto-generated frame ideas.',
    },
  ];

  useEffect(() => {
    const storedPreference = localStorage.getItem(SIDEBAR_ONBOARDING_PREF_KEY);
    if (!storedPreference) {
      localStorage.setItem(SIDEBAR_ONBOARDING_PREF_KEY, 'show');
      localStorage.setItem(SIDEBAR_ONBOARDING_STEP_KEY, '1');
      setShowOnboarding(true);
      setOnboardingStep(1);
      return;
    }

    const storedStep = Number.parseInt(localStorage.getItem(SIDEBAR_ONBOARDING_STEP_KEY) || '1', 10);
    const normalizedStep = Number.isFinite(storedStep) && storedStep >= 1 && storedStep <= 3 ? storedStep : 1;
    setOnboardingStep(normalizedStep);
    setShowOnboarding(storedPreference === 'show');
  }, []);

  const closeOnboarding = () => {
    localStorage.setItem(SIDEBAR_ONBOARDING_PREF_KEY, 'hide');
    localStorage.removeItem(SIDEBAR_ONBOARDING_STEP_KEY);
    setShowOnboarding(false);
  };

  const moveToNextOnboardingStep = () => {
    const totalSteps = onboardingSteps.length;
    if (onboardingStep >= totalSteps) {
      closeOnboarding();
      return;
    }

    const nextStep = onboardingStep + 1;
    setOnboardingStep(nextStep);
    localStorage.setItem(SIDEBAR_ONBOARDING_STEP_KEY, String(nextStep));
  };

  const onToolClicked = (toolId) => {
    const activeStep = onboardingSteps[onboardingStep - 1];
    if (!showOnboarding || !activeStep || activeStep.id !== toolId) return;
    moveToNextOnboardingStep();
  };

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0/mo',
      features: ['1 Project', "10 frames", 'Basic Storyboarding', 'Export to PDF'],
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$12/mo',
      features: ['Unlimited Projects', 'unlimited frames','3D Character Posing', 
        'Export to PDF'],
      popular: true,
    },
    {
      id: 'studio',
      name: 'Studio',
      price: '$49/mo',
      features: ['Everything in Pro', 'Team Collaboration', 'Custom Branding'],
    },
  ];

  const openSubscriptionModal = () => {
    const storedPlan = localStorage.getItem('subscriptionPlan') || 'free';
    setCurrentPlan(storedPlan);
    setSelectedPlan(storedPlan);
    setPlanMessage('');
    setIsSubscriptionModalOpen(true);
  };

  const closeSubscriptionModal = () => {
    setIsSubscriptionModalOpen(false);
    setPlanMessage('');
  };
  const openHelpModal = () => setIsHelpModalOpen(true);
  const closeHelpModal = () => setIsHelpModalOpen(false);

  const handleUpgrade = () => {
    localStorage.setItem('subscriptionPlan', selectedPlan);
    setCurrentPlan(selectedPlan);
    setPlanMessage(`Subscription updated to ${selectedPlan.toUpperCase()}.`);
  };

  const handleCancelSubscription = () => {
    localStorage.setItem('subscriptionPlan', 'free');
    setCurrentPlan('free');
    setSelectedPlan('free');
    setPlanMessage('Subscription canceled. You are now on FREE.');
  };

  const handleResetOnboarding = () => {
    localStorage.removeItem(SIDEBAR_ONBOARDING_PREF_KEY);
    localStorage.removeItem(SIDEBAR_ONBOARDING_STEP_KEY);
    localStorage.removeItem(GALLERY_EDIT_ONBOARDING_SEEN_KEY);
    localStorage.setItem(SIDEBAR_ONBOARDING_PREF_KEY, 'show');
    localStorage.setItem(SIDEBAR_ONBOARDING_STEP_KEY, '1');
    setOnboardingStep(1);
    setShowOnboarding(true);
    setPlanMessage('Onboarding reset. Tips will show again from Step 1.');
  };

  const navItems = [
    { id: 'camera', icon: <Camera size={20} />, label: 'Unity Camera' },
    { id: 'gallery', icon: <Layout size={20} />, label: 'Storyboard' },
    { id: 'ai', icon: <Sparkles size={20} />, label: 'Ai document to Frames' },
  ];

  return (
    <>
    <div className={`flex ${isCameraRoute ? 'h-[calc(100vh-60px)] overflow-hidden' : 'h-screen'} bg-[#0f172a] text-gray-300`}>
      {/* Sidebar Container */}
      <aside className="w-14 z-453 flex flex-col items-center py-4 bg-[#1e1e1e] border-r border-[#333333] shadow-xl">
        
        {/* Top Icons */}
        <div className="flex-1 flex flex-col space-y-4 w-full items-center">
          {navItems.map((item) => {
            
            if (item.id === 'camera') {

               return (
               <button
                            key={item.id}
                            onClick={() => {
                              onToolClicked('camera');
                              navigate('/camera');
                            }}
                            /*onClick={() => {
                              if (item.id === 'storyboard' || item.id === 'ai') {
                                setCurrentPage(item.id);
                              }
                            }}*/
                            className={`hidden md:block relative p-3 rounded-md transition-all duration-200 group
                              ${location.pathname == `/${item.id}`
                                ? 'bg-[#3b82f6] text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                                : 'hover:bg-[#2d2d2d] hover:text-white'
                              }
                              ${showOnboarding && onboardingSteps[onboardingStep - 1]?.id === item.id
                                ? 'border border-amber-300 ring-2 ring-amber-400/70'
                                : 'border border-transparent'
                              }`}
                          >
                            {item.icon}
                            
                            {/* Tooltip on Hover */}
                            <span className="absolute left-14 scale-0 group-hover:scale-100 transition-all origin-left bg-[#333] text-xs font-medium px-2 py-1 rounded shadow-md whitespace-nowrap z-50">
                              {item.label}
                            </span>

                            {/* Active Indicator Line */}
                            {location.pathname == `/${item.id}` && (
                              <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-white rounded-r-full" />
                            )}

                            {showOnboarding && onboardingSteps[onboardingStep - 1]?.id === item.id && (
                              <div className="absolute left-16 top-1/2 z-[60] w-72 -translate-y-1/2 rounded-lg border border-blue-500/40 bg-slate-900/95 p-3 text-left text-white shadow-xl">
                                <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-300">
                                  Step {onboardingStep}/3
                                </div>
                                <div className="mt-1 text-sm font-semibold">
                                  {onboardingSteps[onboardingStep - 1].title}
                                </div>
                                <div className="mt-1 text-xs leading-relaxed text-slate-200">
                                  {onboardingSteps[onboardingStep - 1].message}
                                </div>
                                <div className="mt-3 flex items-center justify-end gap-2">
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      closeOnboarding();
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        closeOnboarding();
                                      }
                                    }}
                                    className="rounded border border-slate-600 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800 cursor-pointer"
                                  >
                                    Skip
                                  </span>
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      moveToNextOnboardingStep();
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        moveToNextOnboardingStep();
                                      }
                                    }}
                                    className="rounded bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-blue-500 cursor-pointer"
                                  >
                                    {onboardingStep === onboardingSteps.length ? 'Done' : 'Next'}
                                  </span>
                                </div>
                              </div>
                            )}
                          </button>
              )

            } else if (item.id === 'gallery') {
              return (<button
                            key={item.id}
                            onClick={() => {
                              onToolClicked('gallery');
                              navigate('/gallery');
                            }}
                            /*onClick={() => {
                              if (item.id === 'storyboard' || item.id === 'ai') {
                                setCurrentPage(item.id);
                              }
                            }}*/
                            className={`relative p-3 rounded-md transition-all duration-200 group
                              ${location.pathname == `/${item.id}`
                                ? 'bg-[#3b82f6] text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                                : 'hover:bg-[#2d2d2d] hover:text-white'
                              }
                              ${showOnboarding && onboardingSteps[onboardingStep - 1]?.id === item.id
                                ? 'border border-amber-300 ring-2 ring-amber-400/70'
                                : 'border border-transparent'
                              }`}
                          >
                            {item.icon}
                            
                            {/* Tooltip on Hover */}
                            <span className="absolute left-14 scale-0 group-hover:scale-100 transition-all origin-left bg-[#333] text-xs font-medium px-2 py-1 rounded shadow-md whitespace-nowrap z-50">
                              {item.label}
                            </span>

                            {/* Active Indicator Line */}
                            {location.pathname == `/${item.id}` && (
                              <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-white rounded-r-full" />
                            )}

                            {showOnboarding && onboardingSteps[onboardingStep - 1]?.id === item.id && (
                              <div className="absolute left-16 top-1/2 z-[60] w-72 -translate-y-1/2 rounded-lg border border-blue-500/40 bg-slate-900/95 p-3 text-left text-white shadow-xl">
                                <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-300">
                                  Step {onboardingStep}/3
                                </div>
                                <div className="mt-1 text-sm font-semibold">
                                  {onboardingSteps[onboardingStep - 1].title}
                                </div>
                                <div className="mt-1 text-xs leading-relaxed text-slate-200">
                                  {onboardingSteps[onboardingStep - 1].message}
                                </div>
                                <div className="mt-3 flex items-center justify-end gap-2">
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      closeOnboarding();
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        closeOnboarding();
                                      }
                                    }}
                                    className="rounded border border-slate-600 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800 cursor-pointer"
                                  >
                                    Skip
                                  </span>
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      moveToNextOnboardingStep();
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        moveToNextOnboardingStep();
                                      }
                                    }}
                                    className="rounded bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-blue-500 cursor-pointer"
                                  >
                                    {onboardingStep === onboardingSteps.length ? 'Done' : 'Next'}
                                  </span>
                                </div>
                              </div>
                            )}
                          </button>
                        )

            } else if (item.id === 'ai') {
          
              return (<button
                            key={item.id}
                            onClick={() => {
                              onToolClicked('ai');
                              navigate('/ai');
                            }}
                            /*onClick={() => {
                              if (item.id === 'storyboard' || item.id === 'ai') {
                                setCurrentPage(item.id);
                              }
                            }}*/
                            className={`relative p-3 rounded-md transition-all duration-200 group
                              ${location.pathname == `/${item.id}`
                                ? 'bg-[#3b82f6] text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                                : 'hover:bg-[#2d2d2d] hover:text-white'
                              }
                              ${showOnboarding && onboardingSteps[onboardingStep - 1]?.id === item.id
                                ? 'border border-amber-300 ring-2 ring-amber-400/70'
                                : 'border border-transparent'
                              }`}
                          >
                            {item.icon}
                            
                            {/* Tooltip on Hover */}
                            <span className="absolute left-14 scale-0 group-hover:scale-100 transition-all origin-left bg-[#333] text-xs font-medium px-2 py-1 rounded shadow-md whitespace-nowrap z-50">
                              {item.label}
                            </span>

                            {/* Active Indicator Line */}
                            {location.pathname == `/${item.id}` && (
                              <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-white rounded-r-full" />
                            )}

                            {showOnboarding && onboardingSteps[onboardingStep - 1]?.id === item.id && (
                              <div className="absolute left-16 top-1/2 z-[60] w-72 -translate-y-1/2 rounded-lg border border-blue-500/40 bg-slate-900/95 p-3 text-left text-white shadow-xl">
                                <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-300">
                                  Step {onboardingStep}/3
                                </div>
                                <div className="mt-1 text-sm font-semibold">
                                  {onboardingSteps[onboardingStep - 1].title}
                                </div>
                                <div className="mt-1 text-xs leading-relaxed text-slate-200">
                                  {onboardingSteps[onboardingStep - 1].message}
                                </div>
                                <div className="mt-3 flex items-center justify-end gap-2">
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      closeOnboarding();
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        closeOnboarding();
                                      }
                                    }}
                                    className="rounded border border-slate-600 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800 cursor-pointer"
                                  >
                                    Skip
                                  </span>
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      moveToNextOnboardingStep();
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        moveToNextOnboardingStep();
                                      }
                                    }}
                                    className="rounded bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-blue-500 cursor-pointer"
                                  >
                                    {onboardingStep === onboardingSteps.length ? 'Done' : 'Next'}
                                  </span>
                                </div>
                              </div>
                            )}
                          </button>
                        )
            }
           })}
          </div>
        {/* Bottom Icons (Settings/Help) */}
        <div className="flex flex-col space-y-4 border-t border-[#333] pt-4 w-full items-center">
          <button
            onClick={openSubscriptionModal}
            className="p-3 hover:bg-[#2d2d2d] transition-colors rounded-md group relative"
          >
            <Settings size={20} />
          </button>
          <button
            onClick={openHelpModal}
            className="p-3 hover:bg-[#2d2d2d] transition-colors rounded-md group relative"
            aria-label="Open Unity help"
          >
            <HelpCircle size={20} />
          </button>
        </div>
      </aside>

      {props.children}

      {/* Content Area 
      <main className="flex-1 overflow-hidden relative">
        <div className="p-6 h-full">
          {activeTab === 'camera' ? (
            <div className="h-full border-2 border-dashed border-gray-700 rounded-xl flex items-center justify-center bg-[#141414]">
              <h2 className="text-2xl font-bold text-gray-500 italic">Unity Camera Scene View</h2>
            </div>
          ) : (
            <div className="h-full border-2 border-dashed border-gray-700 rounded-xl flex items-center justify-center bg-[#141414]">
              <h2 className="text-2xl font-bold text-gray-500 italic">Storyboard Workspace</h2>
            </div>
          )}
        </div>
      </main>*/}
    </div>

    {isSubscriptionModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
        <div className="w-full max-w-5xl rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-white shadow-[0_25px_80px_rgba(0,0,0,0.75)]">
          <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-5">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Manage Subscription</h2>
              <p className="text-sm text-zinc-400">Choose your plan and control billing like Netflix.</p>
            </div>
            <button onClick={closeSubscriptionModal} className="rounded-md p-2 text-zinc-300 hover:bg-zinc-800">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
            {plans.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              const isCurrent = currentPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  className={`relative rounded-xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-red-500 bg-gradient-to-br from-red-900/30 to-zinc-900'
                      : 'border-zinc-700 bg-zinc-900/60 hover:border-zinc-500'
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute right-3 top-3 rounded bg-red-600 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide">
                      Popular
                    </span>
                  )}
                  <div className="mb-2 flex items-center gap-2">
                    {(plan.popular || plan.id == "studio") && (<Crown size={16} className={isSelected ? 'text-red-400' : 'text-zinc-400'} />)}
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                  </div>
                  <p className="mb-4 text-2xl font-bold">{plan.price}</p>
                  <ul className="space-y-2 text-sm text-zinc-300">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check size={14} className="mt-[3px] text-red-400" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {isCurrent && (
                    <div className="mt-4 inline-block rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-300">Current Plan</div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 border-t border-zinc-800 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-zinc-400">
              Selected plan: <span className="font-semibold text-zinc-100">{selectedPlan.toUpperCase()}</span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleResetOnboarding}
                className="rounded-md border border-blue-500/40 px-4 py-2 text-sm text-blue-200 hover:bg-blue-500/10"
              >
                Replay Onboarding
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled
                className="opacity-30 rounded-md border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
              >
                Cancel Subscription
              </button>
              <button
                onClick={handleUpgrade}
                disabled
                className="opacity-30 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
              >
                Upgrade
              </button>
            </div>
          </div>

          {planMessage && (
            <div className="border-t border-zinc-800 bg-zinc-900/50 px-6 py-3 text-sm text-red-200">
              {planMessage}
            </div>
          )}
        </div>
      </div>
    )}

    {isHelpModalOpen && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 px-4">
        <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-white shadow-[0_25px_80px_rgba(0,0,0,0.75)]">
          <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-5">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">How to Use Unity Character Controls</h2>
              <p className="text-sm text-zinc-400">Quick guide for selecting, posing, and moving characters.</p>
            </div>
            <button onClick={closeHelpModal} className="rounded-md p-2 text-zinc-300 hover:bg-zinc-800" aria-label="Close help">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4 px-6 py-5 text-sm text-zinc-200">
            <div>
              <p className="font-semibold text-white">1. Add and select a character</p>
              <p className="mt-1 text-zinc-300">Add a character first, then click that character to select it.</p>
            </div>
            <div>
              <p className="font-semibold text-white">2. Apply a pose</p>
              <p className="mt-1 text-zinc-300">Open <span className="font-semibold">Poses</span> and choose actions like <span className="font-semibold">Run</span> or <span className="font-semibold">Talk</span> to switch to that pose.</p>
            </div>
            <div>
              <p className="font-semibold text-white">3. Manual joint posing</p>
              <p className="mt-1 text-zinc-300">With a character selected, press <span className="font-semibold">C</span> to access joints and pose the character manually.</p>
            </div>
            <div>
              <p className="font-semibold text-white">4. Move with gizmo</p>
              <p className="mt-1 text-zinc-300">With a character selected, press <span className="font-semibold">X</span> to show the move gizmo. Click and hold an axis to move the character.</p>
            </div>
            <div>
              <p className="font-semibold text-white">5. Move around the scene</p>
              <p className="mt-1 text-zinc-300">Hold down the <span className="font-semibold">middle mouse button</span> and drag to move around the scene.</p>
            </div>
            <div>
              <p className="font-semibold text-white">6. Rotate the camera</p>
              <p className="mt-1 text-zinc-300">Hold <span className="font-semibold">Left Shift</span>, then click and drag with the <span className="font-semibold">left mouse button</span> to rotate the camera.</p>
            </div>
          </div>

          <div className="border-t border-zinc-800 px-6 py-4">
            <button
              onClick={closeHelpModal}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default Sidebar;
