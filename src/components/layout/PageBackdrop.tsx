export const PageBackdrop = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070b09]"
      aria-hidden="true"
    >
      {/* Subtle architectural grid matching homepage instrument aesthetic */}
      <div className="absolute inset-0 dw-grid-bg opacity-60" />

      {/* Atmospheric emerald & teal radial light orbs */}
      <div className="absolute -top-32 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-500/[0.08] blur-[140px]" />
      <div className="absolute top-[38%] -left-24 h-[420px] w-[420px] rounded-full bg-emerald-600/[0.05] blur-[130px]" />
      <div className="absolute bottom-[-120px] right-[-80px] h-[460px] w-[520px] rounded-full bg-teal-500/[0.06] blur-[140px]" />

      {/* Soft top edge highlight */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/25 to-transparent" />
    </div>
  );
};
