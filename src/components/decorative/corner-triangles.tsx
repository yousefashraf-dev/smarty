"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

type Orb = {
  position: string;
  color: string;
  drift: number;
  float: [number, number];
};

const ORBS: Orb[] = [
  {
    position: "-start-[18%] -top-[18%] size-[min(62vw,44rem)]",
    color: "rgba(43, 232, 166, 0.30)",
    drift: 70,
    float: [22, -18],
  },
  {
    position: "-end-[16%] -top-[12%] size-[min(54vw,38rem)]",
    color: "rgba(168, 247, 220, 0.38)",
    drift: -56,
    float: [-18, 20],
  },
  {
    position: "-start-[14%] -bottom-[20%] size-[min(58vw,42rem)]",
    color: "rgba(111, 240, 196, 0.26)",
    drift: -48,
    float: [16, 24],
  },
  {
    position: "-end-[18%] -bottom-[22%] size-[min(50vw,36rem)]",
    color: "rgba(214, 252, 233, 0.55)",
    drift: 62,
    float: [-24, -16],
  },
];

function AmbientOrb({
  orb,
  progress,
  reducedMotion,
}: {
  orb: Orb;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const y = useTransform(progress, [0, 1], [0, orb.drift]);

  return (
    <motion.div
      aria-hidden="true"
      className={`absolute ${orb.position}`}
      style={{
        y: reducedMotion ? 0 : y,
        willChange: "transform",
      }}
    >
      <motion.div
        className="size-full rounded-full"
        style={{
          background: `radial-gradient(circle at center, ${orb.color}, transparent 68%)`,
          filter: "blur(64px)",
        }}
        animate={
          reducedMotion
            ? undefined
            : {
                x: [0, orb.float[0], 0],
                y: [0, orb.float[1], 0],
              }
        }
        transition={{
          duration: 16,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      />
    </motion.div>
  );
}

export function CornerTriangles() {
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 26,
    mass: 0.4,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {ORBS.map((orb) => (
        <AmbientOrb
          key={orb.position}
          orb={orb}
          progress={progress}
          reducedMotion={reducedMotion}
        />
      ))}
    </div>
  );
}
