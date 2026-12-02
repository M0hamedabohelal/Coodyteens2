export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* Ambient Lighting Orbs (reduced layer count & GPU blur radius for smooth mobile scroll) */}
      <div className="absolute -top-28 right-[5%] w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] rounded-full bg-gradient-to-br from-amber-400/12 via-orange-400/08 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-[40%] -left-24 w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full bg-gradient-to-tr from-primary/10 via-primary/5 to-transparent blur-3xl pointer-events-none" />

      {/* Micro Dot Grid for Digital Texture */}
      <div
        className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
        style={{
          backgroundImage: `radial-gradient(var(--ink) 1px, transparent 1px)`,
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  );
}

export default AnimatedBackground;
