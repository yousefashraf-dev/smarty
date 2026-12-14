"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type {
  DemoDevice,
  DeviceKind,
  DeviceState,
  RoomId,
} from "@/lib/experience/data";
import { HouseModel } from "@/components/experience/house-model";

export interface ExperienceSceneProps {
  labels: Record<RoomId, string>;
  devices: DemoDevice[];
  lights: Record<RoomId, boolean>;
  deviceStates: Record<string, DeviceState>;
  doorOpen: boolean;
  doorLocked: boolean;
  nightMode: boolean;
  activeKind: DeviceKind | null;
  hoveredRoom: RoomId | null;
  selectedRoom: RoomId | null;
  deviceLabels: Record<DeviceKind, string>;
  onRoomClick: (roomId: RoomId) => void;
  onRoomHover: (roomId: RoomId | null) => void;
}

export function ExperienceScene({
  labels,
  devices,
  lights,
  deviceStates,
  doorOpen,
  doorLocked,
  nightMode,
  activeKind,
  hoveredRoom,
  selectedRoom,
  deviceLabels,
  onRoomClick,
  onRoomHover,
}: ExperienceSceneProps) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [13.5, 12.5, 14.5], fov: 30, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onPointerMissed={() => onRoomHover(null)}
      className="touch-none"
    >
      <HouseModel
        labels={labels}
        devices={devices}
        lights={lights}
        deviceStates={deviceStates}
        doorOpen={doorOpen}
        doorLocked={doorLocked}
        nightMode={nightMode}
        interactive
        activeKind={activeKind}
        hoveredRoom={hoveredRoom}
        selectedRoom={selectedRoom}
        onRoomClick={onRoomClick}
        onRoomHover={onRoomHover}
        deviceLabels={deviceLabels}
      />
      <OrbitControls
        makeDefault
        target={[0, 0.7, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={14}
        maxDistance={32}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.15}
        autoRotate={false}
      />
    </Canvas>
  );
}
