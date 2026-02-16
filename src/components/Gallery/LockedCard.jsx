import { Lock, LockOpen , Crown, CheckCircle2 } from 'lucide-react';

export function LockedCard({ slotNumber, mode = 'locked' }) {
  const isFreeSlot = mode === 'free';
  const isOpenSlot = mode === 'open';
  const isLockedSlot = mode === 'locked';

  const containerClass = isLockedSlot
    ? 'border-gray-500/30 bg-gradient-to-br from-slate-900/40 via-slate-800/40 to-gray-900/20 hover:border-gray-400/50'
    : 'border-emerald-400/40 bg-gradient-to-br from-emerald-600/20 via-emerald-500/10 to-emerald-900/10 hover:border-emerald-300/60';

  const iconClass = isLockedSlot ? 'text-amber-400/60' : 'text-emerald-300';
  const title = isLockedSlot ? 'PRO AND UP' : isOpenSlot ? '' : 'Free Slot';
  const subtitle = isLockedSlot
    ? 'Upgrade to unlock 1000 frames'
    : isOpenSlot
      ? ''
      : 'Available in free plan';

  return (
    <div className={`opacity-73 group relative rounded-xl border-2 p-3 min-h-[240px] h-full flex flex-col justify-between overflow-hidden transition-all duration-300 ${containerClass}`}>
      {/* Background decorative elements */}
      <div className={`absolute ${isLockedSlot ? 'bg-[#090808b2]' : 'bg-[#0908083d]'} inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(20,20,19,0.1),transparent_70%)]`} />
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-gray-500/10 rounded-full blur-3xl group-hover:bg-gray-500/20 transition-all duration-500" />
      {/* Content */}
      <div className="relative z-10 space-y-4">
        {/* Header with slot number */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center border ${isLockedSlot ? 'from-gray-500/20 to-gray-500/20 border-amber-500/30' : 'from-emerald-500/20 to-emerald-600/20 border-emerald-300/40'}`}>
              <span className={`text-xs font-semibold ${isLockedSlot ? 'text-amber-300' : 'text-emerald-200'}`}>#{slotNumber}</span>
            </div>
            <span className="text-xs text-slate-400 font-medium">Frame Slot</span>
          </div>
          {isLockedSlot ? (
            <Crown className="w-5 h-5 text-amber-400/40 group-hover:text-amber-400/60 transition-colors" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-300/80" />
          )}
        </div>

        {/* Lock icon and status */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative mb-3">
            <div className="absolute inset-0 rounded-full blur-xl" />
            <div className="relative w-14 h-14 rounded-full flex items-center justify-center border group-hover:scale-110 transition-transform duration-300">
               {isLockedSlot ? (
                    <Lock className={`w-7 h-7 ${iconClass}`} />
                ) : (
                    <>{/*<LockOpen className={`w-7 h-7 ${iconClass}`} />*/}</>
                )}
            </div>
          </div>
          <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
          <p className="text-xs text-slate-400 text-center max-w-[200px]">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Upgrade CTA */}
      <div className="relative z-10 text-center flex full-w flex-col">
        {isLockedSlot ? (
          <>
            <p className="text-xs text-slate-400 text-center w-full">
              
            </p>
            <p className="text-[10px] text-slate-500 text-center mt-2 w-full">
              Add 1000+ more frames
            </p>
          </>
        ) : (
          <p className="text-xs text-emerald-200/80 text-center w-full">
            This slot is available with your current plan.
          </p>
        )}
      </div>
    </div>
  );
}
