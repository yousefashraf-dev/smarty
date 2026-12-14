"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  ROOMS,
  type DemoDevice,
  type DeviceKind,
  type DeviceState,
  type RoomDefinition,
  type RoomId,
} from "@/lib/experience/data";

const WALL = "#f5f5f7";
const WALL_CAP = "#d2d2d7";
const WOOD = "#d9c3a5";
const WOOD_DARK = "#b8a184";
const WHITE = "#ffffff";
const INK = "#1d1d1f";
const BLUE = "#0071e3";
const GREEN = "#34c759";
const RED = "#ff3b30";

interface BoxProps {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  radius?: number;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

function Box({
  position,
  size,
  color,
  radius = 0.025,
  metalness = 0.02,
  roughness = 0.85,
  emissive,
  emissiveIntensity = 0,
}: BoxProps) {
  return (
    <RoundedBox
      args={size}
      radius={radius}
      smoothness={2}
      position={position}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissiveIntensity}
      />
    </RoundedBox>
  );
}

interface CylinderProps {
  position: [number, number, number];
  args: [number, number, number, number?];
  color: string;
  rotation?: [number, number, number];
  metalness?: number;
  roughness?: number;
}

function Cylinder({
  position,
  args,
  color,
  rotation,
  metalness = 0.05,
  roughness = 0.8,
}: CylinderProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={args} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
      />
    </mesh>
  );
}

function Wall({
  position,
  size,
}: {
  position: [number, number, number];
  size: [number, number, number];
}) {
  return (
    <group position={position}>
      <RoundedBox
        args={size}
        radius={0.02}
        smoothness={2}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={WALL} roughness={0.95} metalness={0.01} />
      </RoundedBox>
      <mesh position={[0, size[1] / 2 + 0.012, 0]} castShadow>
        <boxGeometry args={[size[0] + 0.015, 0.024, size[2] + 0.015]} />
        <meshStandardMaterial color={WALL_CAP} roughness={0.9} />
      </mesh>
    </group>
  );
}

function LivingFurniture() {
  return (
    <group>
      <Box position={[-3, 0.075, 2.6]} size={[3.4, 0.02, 2.3]} color="#ececf1" radius={0.01} />
      <Box position={[-3.4, 0.23, 3.55]} size={[2.3, 0.34, 0.95]} color="#aeb6bd" radius={0.06} />
      <Box position={[-3.4, 0.52, 3.98]} size={[2.3, 0.55, 0.22]} color="#9aa3ab" radius={0.05} />
      <Box position={[-4.5, 0.3, 3.55]} size={[0.22, 0.45, 0.95]} color="#9aa3ab" radius={0.05} />
      <Box position={[-2.3, 0.3, 3.55]} size={[0.22, 0.45, 0.95]} color="#9aa3ab" radius={0.05} />
      <Box position={[-3.95, 0.44, 3.5]} size={[0.95, 0.12, 0.78]} color="#d2d7dc" radius={0.05} />
      <Box position={[-2.85, 0.44, 3.5]} size={[0.95, 0.12, 0.78]} color="#d2d7dc" radius={0.05} />
      <Box position={[-4.2, 0.56, 3.78]} size={[0.42, 0.34, 0.12]} color={WHITE} radius={0.04} />
      <Box position={[-2.6, 0.56, 3.78]} size={[0.42, 0.34, 0.12]} color={WHITE} radius={0.04} />

      <Box position={[-3.4, 0.34, 2.45]} size={[1.4, 0.08, 0.75]} color={WOOD} radius={0.02} />
      <Box position={[-4.0, 0.18, 2.2]} size={[0.08, 0.3, 0.08]} color={WOOD_DARK} radius={0.01} />
      <Box position={[-2.8, 0.18, 2.2]} size={[0.08, 0.3, 0.08]} color={WOOD_DARK} radius={0.01} />
      <Box position={[-4.0, 0.18, 2.7]} size={[0.08, 0.3, 0.08]} color={WOOD_DARK} radius={0.01} />
      <Box position={[-2.8, 0.18, 2.7]} size={[0.08, 0.3, 0.08]} color={WOOD_DARK} radius={0.01} />
      <Box position={[-3.55, 0.42, 2.45]} size={[0.28, 0.08, 0.2]} color={WHITE} radius={0.02} />
      <Box position={[-3.1, 0.42, 2.45]} size={[0.18, 0.08, 0.18]} color={BLUE} radius={0.02} />

      <Box position={[-3.4, 0.22, 1.15]} size={[2.1, 0.36, 0.45]} color={WHITE} radius={0.03} />
      <Box position={[-3.4, 0.95, 0.95]} size={[1.7, 0.95, 0.06]} color={INK} radius={0.02} />
      <Box position={[-3.4, 0.95, 0.99]} size={[1.55, 0.82, 0.02]} color="#0b0b0c" radius={0.01} />
      <Box position={[-3.4, 0.22, 1.15]} size={[1.9, 0.04, 0.4]} color="#e8e8ed" radius={0.01} />

      <Box position={[-1.15, 0.3, 3.2]} size={[0.5, 0.5, 0.5]} color={WOOD} radius={0.03} />
      <Cylinder position={[-1.15, 0.68, 3.2]} args={[0.07, 0.09, 0.28, 16]} color={WHITE} />
      <Cylinder position={[-1.15, 0.88, 3.2]} args={[0.02, 0.03, 0.12, 8]} color="#7a9b76" />

      <Cylinder position={[-5.25, 0.22, 4.2]} args={[0.18, 0.22, 0.32, 20]} color="#d2d2d7" />
      <mesh position={[-5.25, 0.58, 4.2]} castShadow>
        <sphereGeometry args={[0.3, 20, 20]} />
        <meshStandardMaterial color="#7a9b76" roughness={0.9} />
      </mesh>
      <mesh position={[-5.42, 0.8, 4.08]} castShadow>
        <sphereGeometry args={[0.22, 18, 18]} />
        <meshStandardMaterial color="#8fae88" roughness={0.9} />
      </mesh>
      <mesh position={[-5.08, 0.82, 4.32]} castShadow>
        <sphereGeometry args={[0.19, 18, 18]} />
        <meshStandardMaterial color="#6f916c" roughness={0.9} />
      </mesh>

      <Box position={[-1.8, 1.0, 0.075]} size={[0.8, 0.6, 0.04]} color="#d2d2d7" radius={0.01} />
      <Box position={[-0.95, 1.0, 0.075]} size={[0.5, 0.6, 0.04]} color="#b8d8e8" radius={0.01} />
    </group>
  );
}

function KitchenFurniture() {
  return (
    <group>
      <Box position={[2.0, 0.5, 0.35]} size={[2.6, 0.9, 0.65]} color={WHITE} radius={0.03} />
      <Box position={[2.0, 0.96, 0.35]} size={[2.7, 0.06, 0.7]} color="#e8e8ed" radius={0.01} />
      <Box position={[2.0, 1.2, 0.2]} size={[2.4, 0.35, 0.35]} color={WALL} radius={0.02} />
      <Box position={[2.0, 1.02, 0.2]} size={[2.4, 0.02, 0.35]} color="#e8e8ed" radius={0.01} />

      <Box position={[5.4, 0.5, 2.6]} size={[0.65, 0.9, 2.6]} color={WHITE} radius={0.03} />
      <Box position={[5.4, 0.96, 2.6]} size={[0.7, 0.06, 2.7]} color="#e8e8ed" radius={0.01} />

      <Box position={[5.4, 0.96, 1.0]} size={[0.8, 1.8, 0.8]} color="#d2d2d7" radius={0.04} />
      <Box position={[5.4, 0.96, 1.405]} size={[0.02, 1.6, 0.02]} color="#b8b8bf" radius={0.005} />
      <Box position={[5.05, 0.96, 1.415]} size={[0.04, 0.7, 0.04]} color="#86868b" radius={0.01} />

      <Box position={[3.2, 0.5, 2.8]} size={[1.9, 0.9, 0.95]} color="#e8e8ed" radius={0.04} />
      <Box position={[3.2, 0.97, 2.8]} size={[2.0, 0.06, 1.05]} color={WOOD} radius={0.02} />
      <Cylinder position={[2.8, 0.34, 3.65]} args={[0.05, 0.05, 0.56, 10]} color="#86868b" />
      <Cylinder position={[2.8, 0.62, 3.65]} args={[0.24, 0.24, 0.06, 20]} color={WHITE} />
      <Cylinder position={[3.6, 0.34, 3.65]} args={[0.05, 0.05, 0.56, 10]} color="#86868b" />
      <Cylinder position={[3.6, 0.62, 3.65]} args={[0.24, 0.24, 0.06, 20]} color={WHITE} />

      <Box position={[1.2, 0.995, 0.35]} size={[0.55, 0.02, 0.4]} color="#b8b8bf" radius={0.01} />
      <Cylinder position={[1.2, 1.12, 0.18]} args={[0.02, 0.02, 0.25, 10]} color="#86868b" />
      <Box position={[1.2, 1.24, 0.25]} size={[0.02, 0.02, 0.18]} color="#86868b" radius={0.005} />

      <Box position={[2.9, 0.995, 0.35]} size={[0.65, 0.02, 0.42]} color={INK} radius={0.01} />
      {([
        [2.75, 0.25],
        [3.05, 0.25],
        [2.75, 0.45],
        [3.05, 0.45],
      ] as const).map(([x, z]) => (
        <Cylinder
          key={`${x}-${z}`}
          position={[x, 1.01, z]}
          args={[0.06, 0.06, 0.01, 16]}
          color="#333333"
        />
      ))}
    </group>
  );
}

function BedroomOneFurniture() {
  return (
    <group>
      <Box position={[-4, 0.075, -2.1]} size={[2.9, 0.02, 1.9]} color="#ececf1" radius={0.01} />
      <Box position={[-4, 0.22, -3.0]} size={[2.2, 0.32, 2.0]} color={WHITE} radius={0.05} />
      <Box position={[-4, 0.43, -3.0]} size={[2.1, 0.18, 1.9]} color="#f5f5f7" radius={0.04} />
      <Box position={[-4, 0.54, -2.65]} size={[2.0, 0.08, 1.2]} color="#d2d2d7" radius={0.03} />
      <Box position={[-4.45, 0.56, -3.75]} size={[0.7, 0.14, 0.42]} color={WHITE} radius={0.04} />
      <Box position={[-3.55, 0.56, -3.75]} size={[0.7, 0.14, 0.42]} color={WHITE} radius={0.04} />
      <Box position={[-4, 0.65, -4.0]} size={[2.3, 0.9, 0.12]} color="#e8e8ed" radius={0.03} />

      <Box position={[-5.3, 0.3, -3.75]} size={[0.5, 0.5, 0.5]} color={WOOD} radius={0.03} />
      <Box position={[-2.7, 0.3, -3.75]} size={[0.5, 0.5, 0.5]} color={WOOD} radius={0.03} />
      {[-5.3, -2.7].map((x) => (
        <group key={x}>
          <Cylinder position={[x, 0.7, -3.75]} args={[0.03, 0.03, 0.3, 10]} color={INK} />
          <Cylinder position={[x, 0.9, -3.75]} args={[0.12, 0.16, 0.15, 16]} color={WHITE} />
        </group>
      ))}

      <Box position={[-5.25, 0.81, -1.3]} size={[1.4, 1.5, 0.6]} color={WHITE} radius={0.04} />
      <Box position={[-5.25, 0.81, -0.995]} size={[0.02, 1.3, 0.02]} color="#d2d2d7" radius={0.005} />
      <Box position={[-5.25, 0.81, -0.99]} size={[0.1, 0.04, 0.02]} color="#86868b" radius={0.005} />

      <Box position={[-4, 0.3, -1.75]} size={[1.2, 0.4, 0.45]} color="#aeb6bd" radius={0.05} />
      <Box position={[-4, 1.15, -4.925]} size={[1.0, 0.5, 0.04]} color="#b8d8e8" radius={0.01} />
    </group>
  );
}

function BedroomTwoFurniture() {
  return (
    <group>
      <Box position={[0, 0.075, -2.2]} size={[2.4, 0.02, 1.7]} color="#ececf1" radius={0.01} />
      <Box position={[0.8, 0.22, -3.0]} size={[1.3, 0.32, 2.0]} color={WHITE} radius={0.05} />
      <Box position={[0.8, 0.43, -3.0]} size={[1.2, 0.18, 1.9]} color="#f5f5f7" radius={0.04} />
      <Box position={[0.8, 0.54, -2.65]} size={[1.1, 0.08, 1.2]} color="#a7b0b8" radius={0.03} />
      <Box position={[0.8, 0.56, -3.75]} size={[0.7, 0.14, 0.42]} color={WHITE} radius={0.04} />
      <Box position={[0.8, 0.65, -4.0]} size={[1.4, 0.9, 0.12]} color="#e8e8ed" radius={0.03} />

      <Box position={[-1.2, 0.72, -3.7]} size={[1.2, 0.08, 0.6]} color={WOOD} radius={0.02} />
      {([
        [-1.7, -3.45],
        [-0.7, -3.45],
        [-1.7, -3.95],
        [-0.7, -3.95],
      ] as const).map(([x, z]) => (
        <Box
          key={`${x}-${z}`}
          position={[x, 0.4, z]}
          size={[0.06, 0.65, 0.06]}
          color={WOOD_DARK}
          radius={0.01}
        />
      ))}
      <Box position={[-1.2, 0.3, -3.0]} size={[0.5, 0.08, 0.5]} color={INK} radius={0.03} />
      <Box position={[-1.2, 0.55, -2.78]} size={[0.5, 0.5, 0.08]} color={INK} radius={0.03} />

      <Box position={[1.2, 0.81, -1.1]} size={[1.2, 1.5, 0.6]} color={WHITE} radius={0.04} />
      <Box position={[1.2, 0.81, -0.795]} size={[0.02, 1.3, 0.02]} color="#d2d2d7" radius={0.005} />
      <Box position={[1.2, 0.81, -0.79]} size={[0.1, 0.04, 0.02]} color="#86868b" radius={0.005} />

      <Box position={[-0.1, 0.3, -3.75]} size={[0.45, 0.5, 0.45]} color={WOOD} radius={0.03} />
      <Cylinder position={[-0.1, 0.7, -3.75]} args={[0.03, 0.03, 0.3, 10]} color={INK} />
      <Cylinder position={[-0.1, 0.9, -3.75]} args={[0.11, 0.15, 0.14, 16]} color={WHITE} />

      <Box position={[-1.2, 1.2, -4.925]} size={[1.1, 0.06, 0.22]} color={WOOD} radius={0.01} />
      <Box position={[-1.45, 1.28, -4.9]} size={[0.08, 0.22, 0.18]} color={BLUE} radius={0.01} />
      <Box position={[-1.25, 1.28, -4.9]} size={[0.08, 0.26, 0.18]} color="#a7b0b8" radius={0.01} />
      <Box position={[-1.05, 1.28, -4.9]} size={[0.08, 0.2, 0.18]} color="#d2d2d7" radius={0.01} />
    </group>
  );
}

function BathroomFurniture() {
  return (
    <group>
      <Box position={[4.9, 0.31, -3.5]} size={[1.6, 0.5, 0.9]} color={WHITE} radius={0.06} />
      <Box position={[4.9, 0.57, -3.5]} size={[1.4, 0.02, 0.7]} color="#b8d8e8" radius={0.02} />
      <Box position={[4.9, 0.62, -3.5]} size={[1.5, 0.04, 0.8]} color="#f5f5f7" radius={0.02} />

      <Box position={[3.2, 0.25, -4.1]} size={[0.5, 0.4, 0.65]} color={WHITE} radius={0.05} />
      <Box position={[3.2, 0.55, -4.45]} size={[0.5, 0.55, 0.22]} color={WHITE} radius={0.04} />
      <Cylinder position={[3.2, 0.47, -3.95]} args={[0.22, 0.22, 0.08, 20]} color="#f5f5f7" />

      <Box position={[2.35, 0.3, -2.3]} size={[0.5, 0.5, 1.0]} color={WHITE} radius={0.04} />
      <Box position={[2.35, 0.58, -2.3]} size={[0.4, 0.12, 0.6]} color="#e8e8ed" radius={0.02} />
      <Cylinder position={[2.2, 0.72, -2.3]} args={[0.02, 0.02, 0.2, 10]} color="#86868b" />
      <Box position={[2.12, 1.0, -2.3]} size={[0.04, 0.8, 0.9]} color="#b8d8e8" radius={0.01} metalness={0.5} roughness={0.15} />

      <Cylinder position={[2.12, 1.1, -1.2]} args={[0.02, 0.02, 0.8, 10]} color="#86868b" rotation={[Math.PI / 2, 0, 0]} />
      <Box position={[2.12, 0.95, -1.2]} size={[0.04, 0.35, 0.5]} color="#b8d8e8" radius={0.01} />

      <Cylinder position={[5.4, 0.2, -1.0]} args={[0.16, 0.2, 0.28, 18]} color="#d2d2d7" />
      <mesh position={[5.4, 0.5, -1.0]} castShadow>
        <sphereGeometry args={[0.24, 18, 18]} />
        <meshStandardMaterial color="#7a9b76" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Furniture({ roomId }: { roomId: RoomId }) {
  switch (roomId) {
    case "living":
      return <LivingFurniture />;
    case "kitchen":
      return <KitchenFurniture />;
    case "bedroom1":
      return <BedroomOneFurniture />;
    case "bedroom2":
      return <BedroomTwoFurniture />;
    case "bathroom":
      return <BathroomFurniture />;
    default:
      return null;
  }
}

function RoomFloor({
  room,
  interactive,
  activeKind,
  selected,
  onSelect,
  onHover,
}: {
  room: RoomDefinition;
  interactive: boolean;
  activeKind: DeviceKind | null;
  selected: boolean;
  onSelect?: (roomId: RoomId) => void;
  onHover?: (roomId: RoomId | null) => void;
}) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.cursor = "";
      }
    };
  }, []);

  return (
    <group>
      <RoundedBox
        args={[room.size[0] - 0.04, 0.06, room.size[1] - 0.04]}
        radius={0.02}
        smoothness={2}
        position={[room.center[0], 0.03, room.center[1]]}
        receiveShadow
        onClick={
          interactive
            ? (event) => {
                event.stopPropagation();
                onSelect?.(room.id);
              }
            : undefined
        }
        onPointerOver={
          interactive
            ? (event) => {
                event.stopPropagation();
                setHovered(true);
                onHover?.(room.id);
                if (typeof document !== "undefined") {
                  document.body.style.cursor = activeKind
                    ? "crosshair"
                    : "pointer";
                }
              }
            : undefined
        }
        onPointerOut={
          interactive
            ? () => {
                setHovered(false);
                onHover?.(null);
                if (typeof document !== "undefined") {
                  document.body.style.cursor = "";
                }
              }
            : undefined
        }
      >
        <meshStandardMaterial
          color={room.floorColor}
          roughness={0.92}
          metalness={0.02}
        />
      </RoundedBox>
      <mesh
        position={[room.center[0], 0.065, room.center[1]]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => {}}
      >
        <planeGeometry args={[room.size[0] - 0.1, room.size[1] - 0.1]} />
        <meshBasicMaterial
          color={BLUE}
          transparent
          opacity={hovered || selected ? 0.12 : 0}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function createLabelTexture(text: string, active: boolean) {
  const ratio = 3;
  const fontSize = 28;
  const height = 46;
  const paddingX = 15;
  const dotSpace = 14;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return { texture: new THREE.CanvasTexture(canvas), aspect: 3 };
  }

  const font = `600 ${fontSize}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
  ctx.font = font;
  const textWidth = Math.ceil(ctx.measureText(text).width);
  const width = textWidth + paddingX * 2 + dotSpace;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);
  ctx.font = font;

  const isRtl = /[\u0600-\u06FF]/.test(text);
  const radius = height / 2;
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, width - 1, height - 1, radius);
  ctx.shadowColor = "rgba(0, 0, 0, 0.16)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = active ? "#0071e3" : "rgba(255, 255, 255, 0.95)";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = active ? "#0071e3" : "rgba(29, 29, 31, 0.12)";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(
    isRtl ? width - paddingX - 1 : paddingX + 1,
    height / 2,
    3.4,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = active ? "#ffffff" : "#0071e3";
  ctx.fill();

  ctx.fillStyle = active ? "#ffffff" : "#1d1d1f";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.textBaseline = "middle";
  ctx.fillText(
    text,
    isRtl ? width - paddingX - dotSpace : paddingX + dotSpace,
    height / 2 + 0.5,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return { texture, aspect: width / height };
}

function LabelSprite({
  text,
  position,
  active = false,
  pixelHeight = 22,
}: {
  text: string;
  position: [number, number, number];
  active?: boolean;
  pixelHeight?: number;
}) {
  const { texture, aspect } = useMemo(
    () => createLabelTexture(text, active),
    [text, active],
  );
  const spriteRef = useRef<THREE.Sprite>(null);
  const worldPosition = useMemo(() => new THREE.Vector3(), []);
  const { camera, size } = useThree();

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(() => {
    if (!spriteRef.current) return;
    spriteRef.current.getWorldPosition(worldPosition);
    const distance = camera.position.distanceTo(worldPosition);
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 30;
    const worldHeight =
      (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * distance * pixelHeight) /
      Math.max(size.height, 1);
    spriteRef.current.scale.set(worldHeight * aspect, worldHeight, 1);
  });

  return (
    <sprite ref={spriteRef} position={position} renderOrder={20}>
      <spriteMaterial
        map={texture}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}

function RoomLabel({
  room,
  label,
  active,
}: {
  room: RoomDefinition;
  label: string;
  active: boolean;
}) {
  return (
    <LabelSprite
      text={label}
      position={[room.center[0], 2.05, room.center[1]]}
      active={active}
      pixelHeight={24}
    />
  );
}

function Lamp({ room, on }: { room: RoomDefinition; on: boolean }) {
  const lightRef = useRef<THREE.PointLight>(null);
  const bulbRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    if (lightRef.current) {
      lightRef.current.intensity = THREE.MathUtils.damp(
        lightRef.current.intensity,
        on ? 1.5 : 0,
        6,
        delta,
      );
    }
    if (bulbRef.current) {
      bulbRef.current.emissiveIntensity = THREE.MathUtils.damp(
        bulbRef.current.emissiveIntensity,
        on ? 2.2 : 0,
        6,
        delta,
      );
    }
  });

  return (
    <group position={room.lamp}>
      <Cylinder position={[0, -0.11, 0]} args={[0.006, 0.006, 0.22, 6]} color={INK} />
      <Cylinder position={[0, -0.29, 0]} args={[0.06, 0.2, 0.16, 24]} color={WHITE} />
      <mesh position={[0, -0.37, 0]}>
        <sphereGeometry args={[0.075, 18, 18]} />
        <meshStandardMaterial
          ref={bulbRef}
          color="#fff3d6"
          emissive="#ffd9a0"
          emissiveIntensity={0}
          roughness={0.4}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, -0.4, 0]}
        color="#ffd9a0"
        intensity={0}
        distance={5.5}
        decay={2}
      />
    </group>
  );
}

function GlobalLights({ night }: { night: boolean }) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemisphereRef = useRef<THREE.HemisphereLight>(null);
  const directionalRef = useRef<THREE.DirectionalLight>(null);

  useFrame((_, delta) => {
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        night ? 0.2 : 0.62,
        4,
        delta,
      );
    }
    if (hemisphereRef.current) {
      hemisphereRef.current.intensity = THREE.MathUtils.damp(
        hemisphereRef.current.intensity,
        night ? 0.15 : 0.45,
        4,
        delta,
      );
    }
    if (directionalRef.current) {
      directionalRef.current.intensity = THREE.MathUtils.damp(
        directionalRef.current.intensity,
        night ? 0.18 : 1.05,
        4,
        delta,
      );
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.62} />
      <hemisphereLight
        ref={hemisphereRef}
        args={["#ffffff", "#d2d2d7", 0.45]}
      />
      <directionalLight
        ref={directionalRef}
        position={[9, 15, 11]}
        intensity={1.05}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-bias={-0.0004}
      />
    </>
  );
}

function PulseRing({
  color,
  active,
  radius = 0.22,
  rotation = [0, 0, 0],
  position = [0, 0, 0.06],
}: {
  color: string;
  active: boolean;
  radius?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const pulse = active ? (Math.sin(state.clock.elapsedTime * 5) + 1) / 2 : 0;
    ref.current.scale.setScalar(0.8 + pulse * 0.7);
    const material = ref.current.material as THREE.MeshBasicMaterial;
    material.opacity = active ? 0.45 - pulse * 0.3 : 0;
  });

  return (
    <mesh ref={ref} rotation={rotation} position={position}>
      <ringGeometry args={[radius * 0.7, radius, 32]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function SwitchMarker({
  anchor,
  active,
  label,
  showLabel,
  dimmer = false,
}: {
  anchor: [number, number, number];
  active: boolean;
  label: string;
  showLabel: boolean;
  dimmer?: boolean;
}) {
  const color = active ? GREEN : BLUE;
  return (
    <group position={anchor}>
      <RoundedBox args={[0.24, 0.34, 0.06]} radius={0.03} smoothness={2}>
        <meshStandardMaterial color={WHITE} roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, 0.04, 0.045]}>
        <sphereGeometry args={[0.024, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 1.4 : 0.25}
        />
      </mesh>
      {dimmer && (
        <Box
          position={[0, -0.09, 0.045]}
          size={[0.12, 0.02, 0.012]}
          color={active ? GREEN : "#86868b"}
          radius={0.004}
        />
      )}
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.42, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function SensorMarker({
  kind,
  anchor,
  active,
  alarm,
  label,
  showLabel,
}: {
  kind: DeviceKind;
  anchor: [number, number, number];
  active: boolean;
  alarm: boolean;
  label: string;
  showLabel: boolean;
}) {
  const color = alarm ? RED : active ? GREEN : BLUE;

  if (kind === "smokeSensor") {
    return (
      <group position={anchor}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.05, 24]} />
          <meshStandardMaterial color={WHITE} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.035, 0]}>
          <sphereGeometry args={[0.02, 12, 12]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={alarm ? 1.6 : 0.3}
          />
        </mesh>
        <PulseRing
          color={color}
          active={alarm}
          radius={0.24}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.04, 0]}
        />
        {showLabel && (
          <LabelSprite text={label} position={[0, -0.24, 0]} pixelHeight={18} />
        )}
      </group>
    );
  }

  if (kind === "waterLeakSensor") {
    return (
      <group position={anchor}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.03, 20]} />
          <meshStandardMaterial color={WHITE} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={alarm ? 1.6 : 0.3}
          />
        </mesh>
        <PulseRing
          color={color}
          active={alarm}
          radius={0.18}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.02, 0]}
        />
        {showLabel && (
          <LabelSprite text={label} position={[0, 0.24, 0]} pixelHeight={18} />
        )}
      </group>
    );
  }

  if (kind === "temperatureSensor") {
    return (
      <group position={anchor}>
        <RoundedBox args={[0.18, 0.24, 0.06]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color={WHITE} roughness={0.5} />
        </RoundedBox>
        <Box
          position={[0, 0.02, 0.035]}
          size={[0.1, 0.08, 0.01]}
          color="#1d1d1f"
          radius={0.005}
        />
        <mesh position={[0, -0.08, 0.04]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.6}
          />
        </mesh>
        {showLabel && (
          <LabelSprite text={label} position={[0, 0.34, 0]} pixelHeight={18} />
        )}
      </group>
    );
  }

  if (kind === "doorSensor") {
    return (
      <group position={anchor}>
        <Box
          position={[-0.05, 0, 0]}
          size={[0.1, 0.16, 0.05]}
          color={WHITE}
          radius={0.02}
        />
        <Box
          position={[0.07, 0, 0]}
          size={[0.05, 0.16, 0.05]}
          color={WHITE}
          radius={0.015}
        />
        <mesh position={[-0.05, 0.05, 0.03]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshStandardMaterial
            color={active ? RED : GREEN}
            emissive={active ? RED : GREEN}
            emissiveIntensity={0.8}
          />
        </mesh>
        {showLabel && (
          <LabelSprite text={label} position={[0, 0.3, 0]} pixelHeight={18} />
        )}
      </group>
    );
  }

  if (kind === "gasSensor") {
    return (
      <group position={anchor}>
        <RoundedBox args={[0.16, 0.22, 0.08]} radius={0.025} smoothness={2}>
          <meshStandardMaterial color={WHITE} roughness={0.5} />
        </RoundedBox>
        {[0.04, 0, -0.04].map((y) => (
          <Box
            key={y}
            position={[0, y, 0.045]}
            size={[0.08, 0.012, 0.01]}
            color="#b8b8bf"
            radius={0.004}
          />
        ))}
        <mesh position={[0.04, 0.075, 0.045]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={alarm ? 1.8 : 0.4}
          />
        </mesh>
        <PulseRing color={color} active={alarm} radius={0.24} />
        {showLabel && (
          <LabelSprite text={label} position={[0, 0.32, 0]} pixelHeight={18} />
        )}
      </group>
    );
  }

  if (kind === "motionSensor") {
    return (
      <group position={anchor}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.04, 24]} />
          <meshStandardMaterial color={WHITE} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.045, 0]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial
            color={INK}
            roughness={0.25}
            emissive={active ? "#ffd9a0" : "#000000"}
            emissiveIntensity={active ? 0.8 : 0}
          />
        </mesh>
        {showLabel && (
          <LabelSprite text={label} position={[0, -0.24, 0]} pixelHeight={18} />
        )}
      </group>
    );
  }

  return (
    <group position={anchor}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.05, 24]} />
        <meshStandardMaterial color={WHITE} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial
          color={INK}
          roughness={0.25}
          emissive={active ? "#ffd9a0" : "#000000"}
          emissiveIntensity={active ? 0.8 : 0}
        />
      </mesh>
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.36, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function CameraMarker({
  anchor,
  recording,
  label,
  showLabel,
}: {
  anchor: [number, number, number];
  recording: boolean;
  label: string;
  showLabel: boolean;
}) {
  return (
    <group position={anchor}>
      <Box
        position={[0, -0.08, 0]}
        size={[0.12, 0.12, 0.2]}
        color={WHITE}
        radius={0.03}
      />
      <mesh position={[0, -0.08, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.06, 16]} />
        <meshStandardMaterial color={INK} roughness={0.2} />
      </mesh>
      <mesh position={[0.05, -0.02, 0.11]}>
        <sphereGeometry args={[0.014, 8, 8]} />
        <meshStandardMaterial
          color={recording ? RED : GREEN}
          emissive={recording ? RED : GREEN}
          emissiveIntensity={recording ? 1.6 : 0.5}
        />
      </mesh>
      {recording && <PulseRing color={RED} active radius={0.16} position={[0.05, -0.02, 0.12]} />}
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.2, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function LockMarker({
  anchor,
  locked,
  label,
  showLabel,
}: {
  anchor: [number, number, number];
  locked: boolean;
  label: string;
  showLabel: boolean;
}) {
  return (
    <group position={anchor}>
      <RoundedBox args={[0.16, 0.26, 0.05]} radius={0.025} smoothness={2}>
        <meshStandardMaterial color={WHITE} roughness={0.5} />
      </RoundedBox>
      <Box
        position={[0, 0.06, 0.035]}
        size={[0.08, 0.06, 0.01]}
        color={INK}
        radius={0.005}
      />
      <mesh position={[0, -0.06, 0.04]}>
        <sphereGeometry args={[0.018, 10, 10]} />
        <meshStandardMaterial
          color={locked ? GREEN : RED}
          emissive={locked ? GREEN : RED}
          emissiveIntensity={1}
        />
      </mesh>
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.34, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function DoorbellMarker({
  anchor,
  label,
  showLabel,
}: {
  anchor: [number, number, number];
  label: string;
  showLabel: boolean;
}) {
  return (
    <group position={anchor}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.03, 20]} />
        <meshStandardMaterial color={WHITE} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={0.6} />
      </mesh>
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.26, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function SirenMarker({
  anchor,
  alarm,
  label,
  showLabel,
}: {
  anchor: [number, number, number];
  alarm: boolean;
  label: string;
  showLabel: boolean;
}) {
  const redRef = useRef<THREE.MeshStandardMaterial>(null);
  const blueRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const pulse = (Math.sin(state.clock.elapsedTime * 8) + 1) / 2;
    if (redRef.current) {
      redRef.current.emissiveIntensity = alarm ? 0.3 + pulse * 1.6 : 0;
    }
    if (blueRef.current) {
      blueRef.current.emissiveIntensity = alarm ? 0.3 + (1 - pulse) * 1.6 : 0;
    }
  });

  return (
    <group position={anchor}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.05, 24]} />
        <meshStandardMaterial color={WHITE} roughness={0.45} />
      </mesh>
      <mesh position={[-0.04, -0.035, 0]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial ref={redRef} color={RED} emissive={RED} emissiveIntensity={0} />
      </mesh>
      <mesh position={[0.04, -0.035, 0]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial ref={blueRef} color="#0071e3" emissive="#0071e3" emissiveIntensity={0} />
      </mesh>
      <PulseRing
        color={RED}
        active={alarm}
        radius={0.26}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
      />
      {showLabel && (
        <LabelSprite text={label} position={[0, -0.26, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function PlugMarker({
  anchor,
  on,
  label,
  showLabel,
}: {
  anchor: [number, number, number];
  on: boolean;
  label: string;
  showLabel: boolean;
}) {
  return (
    <group position={anchor}>
      <RoundedBox args={[0.18, 0.24, 0.06]} radius={0.03} smoothness={2}>
        <meshStandardMaterial color={WHITE} roughness={0.5} />
      </RoundedBox>
      <Box
        position={[0, 0.02, 0.04]}
        size={[0.06, 0.06, 0.01]}
        color={INK}
        radius={0.005}
      />
      <mesh position={[0, -0.07, 0.04]}>
        <sphereGeometry args={[0.014, 8, 8]} />
        <meshStandardMaterial
          color={on ? GREEN : "#86868b"}
          emissive={on ? GREEN : "#000000"}
          emissiveIntensity={on ? 1.2 : 0}
        />
      </mesh>
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.32, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function ArMarker({
  anchor,
  label,
  showLabel,
}: {
  anchor: [number, number, number];
  label: string;
  showLabel: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.8;
    groupRef.current.position.y =
      0.28 + Math.sin(state.clock.elapsedTime * 1.6) * 0.04;
  });

  return (
    <group position={anchor}>
      <group ref={groupRef} position={[0, 0.28, 0]}>
        <mesh>
          <boxGeometry args={[0.16, 0.16, 0.16]} />
          <meshStandardMaterial
            color="#00c2ff"
            emissive="#00c2ff"
            emissiveIntensity={0.7}
            transparent
            opacity={0.75}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.17, 0.008, 8, 32]} />
          <meshStandardMaterial color="#00c2ff" emissive="#00c2ff" emissiveIntensity={1} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[0.16, 0.2, 32]} />
        <meshBasicMaterial color="#00c2ff" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.62, 0]} pixelHeight={18} />
      )}
    </group>
  );
}

function CurtainUnit({
  room,
  open,
  label,
  showLabel,
}: {
  room: RoomDefinition;
  open: number;
  label: string;
  showLabel: boolean;
}) {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const anchor = room.anchors.curtain;
  const width = room.curtainWidth;
  const half = width / 2;
  const closedX = half / 2;
  const openX = half + half * 0.35;
  const targetScale = open > 50 ? 0.55 : 1;

  useFrame((_, delta) => {
    const targetX = open > 50 ? openX : closedX;
    if (leftRef.current) {
      leftRef.current.position.x = THREE.MathUtils.damp(
        leftRef.current.position.x,
        -targetX,
        6,
        delta,
      );
      leftRef.current.scale.x = THREE.MathUtils.damp(
        leftRef.current.scale.x,
        targetScale,
        6,
        delta,
      );
    }
    if (rightRef.current) {
      rightRef.current.position.x = THREE.MathUtils.damp(
        rightRef.current.position.x,
        targetX,
        6,
        delta,
      );
      rightRef.current.scale.x = THREE.MathUtils.damp(
        rightRef.current.scale.x,
        targetScale,
        6,
        delta,
      );
    }
  });

  return (
    <group position={anchor}>
      <Box
        position={[0, 0, 0.02]}
        size={[width, 1.1, 0.03]}
        color="#b8d8e8"
        radius={0.01}
        metalness={0.15}
        roughness={0.2}
      />
      <Box position={[0, 0.57, 0.04]} size={[width + 0.08, 0.04, 0.06]} color={WHITE} radius={0.01} />
      <Box position={[0, -0.57, 0.04]} size={[width + 0.08, 0.04, 0.06]} color={WHITE} radius={0.01} />
      <Box position={[-width / 2 - 0.02, 0, 0.04]} size={[0.04, 1.14, 0.06]} color={WHITE} radius={0.01} />
      <Box position={[width / 2 + 0.02, 0, 0.04]} size={[0.04, 1.14, 0.06]} color={WHITE} radius={0.01} />
      <Cylinder
        position={[0, 0.62, 0.1]}
        args={[0.012, 0.012, width + 0.2, 10]}
        color={WOOD_DARK}
        rotation={[0, 0, Math.PI / 2]}
      />
      <group ref={leftRef} position={[-closedX, 0, 0.08]}>
        <Box position={[0, 0, 0]} size={[half, 1.2, 0.04]} color="#cbb89d" radius={0.01} />
        <Box position={[0, 0, 0.025]} size={[half * 0.9, 1.14, 0.01]} color="#bda98c" radius={0.005} />
      </group>
      <group ref={rightRef} position={[closedX, 0, 0.08]}>
        <Box position={[0, 0, 0]} size={[half, 1.2, 0.04]} color="#cbb89d" radius={0.01} />
        <Box position={[0, 0, 0.025]} size={[half * 0.9, 1.14, 0.01]} color="#bda98c" radius={0.005} />
      </group>
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.86, 0.1]} pixelHeight={18} />
      )}
    </group>
  );
}

function AcUnit({
  room,
  on,
  label,
  showLabel,
}: {
  room: RoomDefinition;
  on: boolean;
  label: string;
  showLabel: boolean;
}) {
  const louverRef = useRef<THREE.Group>(null);
  const anchor = room.anchors.ac;

  useFrame((_, delta) => {
    if (!louverRef.current) return;
    louverRef.current.rotation.x = THREE.MathUtils.damp(
      louverRef.current.rotation.x,
      on ? -0.55 : 0,
      5,
      delta,
    );
  });

  return (
    <group position={anchor}>
      <RoundedBox args={[0.8, 0.26, 0.2]} radius={0.04} smoothness={2}>
        <meshStandardMaterial color={WHITE} roughness={0.5} />
      </RoundedBox>
      <Box
        position={[0, -0.09, 0.11]}
        size={[0.7, 0.03, 0.04]}
        color={on ? "#7fd4ff" : "#d2d2d7"}
        radius={0.01}
        emissive={on ? "#7fd4ff" : "#000000"}
        emissiveIntensity={on ? 0.8 : 0}
      />
      <group ref={louverRef} position={[0, -0.1, 0.12]}>
        <Box position={[0, 0, 0]} size={[0.7, 0.06, 0.02]} color={WHITE} radius={0.008} />
      </group>
      <mesh position={[0.32, 0.08, 0.11]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial
          color={on ? GREEN : "#86868b"}
          emissive={on ? GREEN : "#000000"}
          emissiveIntensity={on ? 1 : 0}
        />
      </mesh>
      {on && (
        <pointLight
          position={[0, -0.35, 0.5]}
          color="#7fd4ff"
          intensity={0.35}
          distance={3}
          decay={2}
        />
      )}
      {showLabel && (
        <LabelSprite text={label} position={[0, 0.36, 0.1]} pixelHeight={18} />
      )}
    </group>
  );
}

function FrontDoor({
  open,
  locked,
  hasLock,
  hasSensor,
  hasDoorbell,
}: {
  open: boolean;
  locked: boolean;
  hasLock: boolean;
  hasSensor: boolean;
  hasDoorbell: boolean;
}) {
  const doorRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!doorRef.current) return;
    doorRef.current.rotation.y = THREE.MathUtils.damp(
      doorRef.current.rotation.y,
      open ? Math.PI / 2 : 0,
      6,
      delta,
    );
  });

  return (
    <group>
      <Box position={[-5.93, 0.76, 2.0]} size={[0.08, 1.52, 0.06]} color={WOOD_DARK} radius={0.01} />
      <Box position={[-5.93, 0.76, 3.0]} size={[0.08, 1.52, 0.06]} color={WOOD_DARK} radius={0.01} />
      <Box position={[-5.93, 1.48, 2.5]} size={[0.08, 0.08, 1.06]} color={WOOD_DARK} radius={0.01} />

      <group ref={doorRef} position={[-5.9, 0, 2.0]}>
        <Box position={[0, 0.76, 0.5]} size={[0.06, 1.4, 1.0]} color="#8a6a4f" radius={0.02} />
        <Box position={[0.04, 0.76, 0.5]} size={[0.02, 1.0, 0.7]} color="#9b7a5c" radius={0.01} />
        <Cylinder
          position={[0.06, 0.76, 0.9]}
          args={[0.02, 0.02, 0.08, 12]}
          color="#c9a227"
          rotation={[0, 0, Math.PI / 2]}
        />
        <mesh position={[0.07, 0.95, 0.75]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshStandardMaterial
            color={locked ? GREEN : RED}
            emissive={locked ? GREEN : RED}
            emissiveIntensity={0.8}
          />
        </mesh>
        {hasLock && (
          <group position={[0.06, 0.95, 0.62]}>
            <Box position={[0, 0, 0]} size={[0.02, 0.16, 0.1]} color={INK} radius={0.01} />
            <mesh position={[0.012, 0.04, 0]}>
              <sphereGeometry args={[0.009, 8, 8]} />
              <meshStandardMaterial
                color={locked ? GREEN : RED}
                emissive={locked ? GREEN : RED}
                emissiveIntensity={1}
              />
            </mesh>
          </group>
        )}
      </group>

      {hasSensor && (
        <group position={[-5.88, 1.3, 2.05]}>
          <Box position={[-0.04, 0, 0]} size={[0.07, 0.14, 0.05]} color={WHITE} radius={0.015} />
          <Box position={[0.05, 0, 0]} size={[0.04, 0.14, 0.05]} color={WHITE} radius={0.012} />
          <mesh position={[-0.04, 0.04, 0.03]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.8} />
          </mesh>
        </group>
      )}

      {hasDoorbell && (
        <group position={[-5.88, 1.15, 3.18]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 20]} />
            <meshStandardMaterial color={WHITE} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      <Box position={[-5.5, 0.07, 2.5]} size={[0.8, 0.02, 0.6]} color="#6b6b70" radius={0.01} />
    </group>
  );
}

function DeviceMarker({
  device,
  room,
  state,
  showLabel,
  active,
  doorLocked,
  label,
}: {
  device: DemoDevice;
  room: RoomDefinition;
  state: DeviceState;
  showLabel: boolean;
  active: boolean;
  doorLocked: boolean;
  label: string;
}) {
  const anchor = room.anchors[device.kind];

  switch (device.kind) {
    case "switch":
    case "dimmer":
      return (
        <SwitchMarker
          anchor={anchor}
          active={active}
          label={label}
          showLabel={showLabel}
          dimmer={device.kind === "dimmer"}
        />
      );
    case "plug":
      return (
        <PlugMarker anchor={anchor} on={active} label={label} showLabel={showLabel} />
      );
    case "motionSensor":
    case "lightSensor":
    case "doorSensor":
    case "gasSensor":
    case "smokeSensor":
    case "waterLeakSensor":
    case "temperatureSensor":
      return (
        <SensorMarker
          kind={device.kind}
          anchor={anchor}
          active={active}
          alarm={Boolean(state.alarm)}
          label={label}
          showLabel={showLabel}
        />
      );
    case "smartLock":
      return (
        <LockMarker
          anchor={anchor}
          locked={doorLocked}
          label={label}
          showLabel={showLabel}
        />
      );
    case "camera":
      return (
        <CameraMarker
          anchor={anchor}
          recording={Boolean(state.recording)}
          label={label}
          showLabel={showLabel}
        />
      );
    case "doorbell":
      return (
        <DoorbellMarker anchor={anchor} label={label} showLabel={showLabel} />
      );
    case "siren":
      return (
        <SirenMarker
          anchor={anchor}
          alarm={Boolean(state.alarm)}
          label={label}
          showLabel={showLabel}
        />
      );
    case "arView":
      return <ArMarker anchor={anchor} label={label} showLabel={showLabel} />;
    case "curtain":
    case "ac":
      return null;
    default:
      return null;
  }
}

export interface HouseModelProps {
  labels: Record<RoomId, string>;
  devices: DemoDevice[];
  lights: Record<RoomId, boolean>;
  deviceStates: Record<string, DeviceState>;
  doorOpen: boolean;
  doorLocked: boolean;
  nightMode: boolean;
  interactive?: boolean;
  activeKind?: DeviceKind | null;
  hoveredRoom?: RoomId | null;
  selectedRoom?: RoomId | null;
  onRoomClick?: (roomId: RoomId) => void;
  onRoomHover?: (roomId: RoomId | null) => void;
  deviceLabels: Record<DeviceKind, string>;
}

export function HouseModel({
  labels,
  devices,
  lights,
  deviceStates,
  doorOpen,
  doorLocked,
  nightMode,
  interactive = false,
  activeKind = null,
  hoveredRoom = null,
  selectedRoom = null,
  onRoomClick,
  onRoomHover,
  deviceLabels,
}: HouseModelProps) {
  const { size } = useThree();
  const showRoomLabels = size.width >= 768;
  const livingDoorKinds = new Set<DeviceKind>([
    "smartLock",
    "doorSensor",
    "doorbell",
  ]);

  const hasLivingDevice = (kind: DeviceKind) =>
    devices.some((device) => device.roomId === "living" && device.kind === kind);

  return (
    <group>
      <GlobalLights night={nightMode} />

      <mesh
        position={[0, -0.32, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[9.5, 64]} />
        <meshStandardMaterial
          color={nightMode ? "#14161c" : "#f0f0f2"}
          roughness={1}
        />
      </mesh>
      <ContactShadows
        position={[0, -0.3, 0]}
        opacity={0.32}
        scale={22}
        blur={2.6}
        far={4}
        resolution={512}
        frames={1}
        color="#1d1d1f"
      />

      <RoundedBox
        args={[12.4, 0.3, 10.4]}
        radius={0.14}
        smoothness={3}
        position={[0, -0.15, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={nightMode ? "#2b2f3a" : "#e5e5ea"}
          roughness={0.9}
          metalness={0.02}
        />
      </RoundedBox>

      <Wall position={[0, 0.81, -5]} size={[12.12, 1.5, 0.12]} />
      <Wall position={[-6, 0.81, -1.53]} size={[0.12, 1.5, 7.06]} />
      <Wall position={[-6, 0.81, 4.03]} size={[0.12, 1.5, 2.06]} />
      <Wall position={[-6, 1.51, 2.5]} size={[0.12, 0.1, 1.0]} />
      <Wall position={[0, 0.15, 5]} size={[12.12, 0.18, 0.12]} />
      <Wall position={[6, 0.15, 0]} size={[0.12, 0.18, 10.12]} />

      <Wall position={[-5.5, 0.81, 0]} size={[1.0, 1.5, 0.12]} />
      <Wall position={[-2.2, 0.81, 0]} size={[3.2, 1.5, 0.12]} />
      <Wall position={[2.0, 0.81, 0]} size={[2.8, 1.5, 0.12]} />
      <Wall position={[5.3, 0.81, 0]} size={[1.4, 1.5, 0.12]} />
      {[-4.4, 0, 4.0].map((x) => (
        <Wall key={x} position={[x, 1.38, 0]} size={[1.2, 0.15, 0.12]} />
      ))}

      <Wall position={[0, 0.81, 0.9]} size={[0.12, 1.5, 1.8]} />
      <Wall position={[0, 0.81, 4.4]} size={[0.12, 1.5, 1.2]} />
      <Wall position={[-2, 0.81, -2.5]} size={[0.12, 1.5, 5]} />
      <Wall position={[2, 0.81, -2.5]} size={[0.12, 1.5, 5]} />

      <FrontDoor
        open={doorOpen}
        locked={doorLocked}
        hasLock={hasLivingDevice("smartLock")}
        hasSensor={hasLivingDevice("doorSensor")}
        hasDoorbell={hasLivingDevice("doorbell")}
      />

      {ROOMS.map((room) => (
        <RoomFloor
          key={room.id}
          room={room}
          interactive={interactive}
          activeKind={activeKind}
          selected={selectedRoom === room.id}
          onSelect={onRoomClick}
          onHover={onRoomHover}
        />
      ))}

      {ROOMS.map((room) => (
        <Furniture key={`furniture-${room.id}`} roomId={room.id} />
      ))}

      {ROOMS.map((room) => (
        <Lamp key={`lamp-${room.id}`} room={room} on={lights[room.id]} />
      ))}

      {ROOMS.map((room) => {
        const curtainDevice = devices.find(
          (device) => device.roomId === room.id && device.kind === "curtain",
        );
        if (!curtainDevice) return null;
        return (
          <CurtainUnit
            key={`curtain-${room.id}`}
            room={room}
            open={deviceStates[curtainDevice.id]?.open ?? 100}
            label={deviceLabels.curtain}
            showLabel={showRoomLabels && hoveredRoom === room.id}
          />
        );
      })}

      {ROOMS.map((room) => {
        const acDevice = devices.find(
          (device) => device.roomId === room.id && device.kind === "ac",
        );
        if (!acDevice) return null;
        return (
          <AcUnit
            key={`ac-${room.id}`}
            room={room}
            on={Boolean(deviceStates[acDevice.id]?.on)}
            label={deviceLabels.ac}
            showLabel={showRoomLabels && hoveredRoom === room.id}
          />
        );
      })}

      {ROOMS.map((room) =>
        devices
          .filter(
            (device) =>
              device.roomId === room.id &&
              !(room.id === "living" && livingDoorKinds.has(device.kind)),
          )
          .map((device) => {
            const state = deviceStates[device.id] ?? {};
            const active =
              device.kind === "switch" || device.kind === "dimmer"
                ? lights[room.id]
                : device.kind === "plug"
                  ? Boolean(state.on)
                  : device.kind === "motionSensor" ||
                      device.kind === "lightSensor"
                    ? lights[room.id]
                    : device.kind === "doorSensor"
                      ? doorOpen
                      : device.kind === "gasSensor" ||
                          device.kind === "smokeSensor" ||
                          device.kind === "waterLeakSensor" ||
                          device.kind === "siren"
                        ? Boolean(state.alarm)
                        : device.kind === "camera"
                          ? Boolean(state.recording)
                          : device.kind === "smartLock"
                            ? !doorLocked
                            : false;

            return (
              <DeviceMarker
                key={device.id}
                device={device}
                room={room}
                state={state}
                showLabel={showRoomLabels && hoveredRoom === room.id}
                active={active}
                doorLocked={doorLocked}
                label={deviceLabels[device.kind]}
              />
            );
          }),
      )}

      {showRoomLabels &&
        ROOMS.map((room) => (
          <RoomLabel
            key={`label-${room.id}`}
            room={room}
            label={labels[room.id]}
            active={hoveredRoom === room.id || selectedRoom === room.id}
          />
        ))}
    </group>
  );
}
