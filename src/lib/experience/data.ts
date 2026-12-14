export type RoomId =
  | "living"
  | "kitchen"
  | "bedroom1"
  | "bedroom2"
  | "bathroom";

export type DeviceKind =
  | "switch"
  | "dimmer"
  | "plug"
  | "motionSensor"
  | "lightSensor"
  | "doorSensor"
  | "gasSensor"
  | "smokeSensor"
  | "waterLeakSensor"
  | "temperatureSensor"
  | "smartLock"
  | "camera"
  | "doorbell"
  | "siren"
  | "curtain"
  | "ac"
  | "arView";

export type DeviceCategory =
  | "control"
  | "sensors"
  | "security"
  | "comfort"
  | "experience";

export interface DemoDevice {
  id: string;
  kind: DeviceKind;
  roomId: RoomId;
}

export interface DeviceState {
  on?: boolean;
  open?: number;
  alarm?: boolean;
  recording?: boolean;
  temperature?: number;
  brightness?: number;
}

export interface RoomDefinition {
  id: RoomId;
  center: [number, number];
  size: [number, number];
  floorColor: string;
  lamp: [number, number, number];
  anchors: Record<DeviceKind, [number, number, number]>;
  curtainWidth: number;
}

export const DEVICE_KINDS: DeviceKind[] = [
  "switch",
  "dimmer",
  "plug",
  "motionSensor",
  "lightSensor",
  "doorSensor",
  "gasSensor",
  "smokeSensor",
  "waterLeakSensor",
  "temperatureSensor",
  "smartLock",
  "camera",
  "doorbell",
  "siren",
  "curtain",
  "ac",
  "arView",
];

export const DEVICE_CATEGORIES: DeviceCategory[] = [
  "control",
  "sensors",
  "security",
  "comfort",
  "experience",
];

export const DEVICE_CATEGORY: Record<DeviceKind, DeviceCategory> = {
  switch: "control",
  dimmer: "control",
  plug: "control",
  motionSensor: "sensors",
  lightSensor: "sensors",
  doorSensor: "sensors",
  gasSensor: "sensors",
  smokeSensor: "sensors",
  waterLeakSensor: "sensors",
  temperatureSensor: "sensors",
  smartLock: "security",
  camera: "security",
  doorbell: "security",
  siren: "security",
  curtain: "comfort",
  ac: "comfort",
  arView: "experience",
};

interface RoomBase {
  id: RoomId;
  center: [number, number];
  size: [number, number];
  floorColor: string;
  lamp: [number, number, number];
  curtainWidth: number;
}

const ROOM_BASES: RoomBase[] = [
  {
    id: "living",
    center: [-3, 2.5],
    size: [6, 5],
    floorColor: "#d9c3a5",
    lamp: [-3, 1.5, 2.5],
    curtainWidth: 1.4,
  },
  {
    id: "kitchen",
    center: [3, 2.5],
    size: [6, 5],
    floorColor: "#e7e7ec",
    lamp: [3, 1.5, 2.5],
    curtainWidth: 1.2,
  },
  {
    id: "bedroom1",
    center: [-4, -2.5],
    size: [4, 5],
    floorColor: "#ddc9ad",
    lamp: [-4, 1.5, -2.5],
    curtainWidth: 1.4,
  },
  {
    id: "bedroom2",
    center: [0, -2.5],
    size: [4, 5],
    floorColor: "#d9c3a5",
    lamp: [0, 1.5, -2.5],
    curtainWidth: 1.4,
  },
  {
    id: "bathroom",
    center: [4, -2.5],
    size: [4, 5],
    floorColor: "#e3edf1",
    lamp: [4, 1.5, -2.5],
    curtainWidth: 1.2,
  },
];

const SWITCH_ANCHORS: Record<RoomId, [number, number, number]> = {
  living: [-3.1, 0.72, 0.075],
  kitchen: [3.1, 0.72, 0.075],
  bedroom1: [-4.1, 0.72, -4.925],
  bedroom2: [0.1, 0.72, -4.925],
  bathroom: [4.1, 0.72, -4.925],
};

const LIGHT_SENSOR_ANCHORS: Record<RoomId, [number, number, number]> = {
  living: [-3.9, 1.14, 0.075],
  kitchen: [3.9, 1.14, 0.075],
  bedroom1: [-4.8, 1.14, -4.925],
  bedroom2: [0.8, 1.14, -4.925],
  bathroom: [4.8, 1.14, -4.925],
};

function clampX(value: number, left: number, right: number): number {
  return Math.min(right - 0.2, Math.max(left + 0.2, value));
}

function buildAnchors(room: RoomBase): Record<DeviceKind, [number, number, number]> {
  const [cx, cz] = room.center;
  const [width, depth] = room.size;
  const backZ = cz - depth / 2 + 0.09;
  const leftX = cx - width / 2 + 0.12;
  const rightX = cx + width / 2 - 0.12;
  const ceilingY = 1.44;

  const anchors: Record<DeviceKind, [number, number, number]> = {
    switch: SWITCH_ANCHORS[room.id],
    dimmer: [clampX(cx + 0.5, leftX, rightX), 0.72, backZ],
    plug: [clampX(cx + 1.0, leftX, rightX), 0.3, backZ],
    motionSensor: [cx, ceilingY, cz - 1.0],
    lightSensor: LIGHT_SENSOR_ANCHORS[room.id],
    doorSensor: [leftX + 0.3, 1.32, backZ],
    gasSensor: [leftX + 0.58, 1.02, backZ],
    smokeSensor: [cx + 0.8, ceilingY, cz],
    waterLeakSensor: [clampX(cx + 0.8, leftX, rightX), 0.12, cz + 1.2],
    temperatureSensor: [leftX + 1.6, 1.2, backZ],
    smartLock: [leftX + 0.3, 0.78, backZ],
    camera: [cx, 1.46, cz + 1.6],
    doorbell: [leftX + 0.78, 1.08, backZ],
    siren: [cx - 0.8, ceilingY, cz],
    curtain: [clampX(cx + 1.4, leftX, rightX), 1.0, backZ],
    ac: [leftX + 0.8, 1.3, backZ],
    arView: [cx + 0.4, 0.12, cz + 0.8],
  };

  if (room.id === "living") {
    anchors.smartLock = [-5.88, 0.95, 2.72];
    anchors.doorSensor = [-5.88, 1.3, 2.05];
    anchors.doorbell = [-5.88, 1.15, 3.18];
    anchors.curtain = [-1.6, 1.0, backZ];
    anchors.ac = [-5.38, 1.3, backZ];
    anchors.gasSensor = [-5.58, 1.05, backZ];
    anchors.temperatureSensor = [-4.28, 1.2, backZ];
  }

  if (room.id === "kitchen") {
    anchors.gasSensor = [0.62, 1.12, backZ];
    anchors.ac = [3.6, 1.3, backZ];
    anchors.temperatureSensor = [4.2, 1.2, backZ];
    anchors.curtain = [5.0, 1.0, backZ];
    anchors.doorSensor = [0.42, 1.25, backZ];
    anchors.smartLock = [0.42, 0.9, backZ];
    anchors.doorbell = [0.42, 1.1, backZ];
  }

  if (room.id === "bedroom2") {
    anchors.curtain = [0.9, 1.0, backZ];
  }

  if (room.id === "bedroom1") {
    anchors.curtain = [-4, 1.0, backZ];
  }

  if (room.id === "bathroom") {
    anchors.waterLeakSensor = [3.2, 0.12, -3.6];
    anchors.curtain = [4.9, 1.0, backZ];
  }

  return anchors;
}

export const ROOMS: RoomDefinition[] = ROOM_BASES.map((room) => ({
  ...room,
  anchors: buildAnchors(room),
}));

export const ROOM_IDS: RoomId[] = ROOMS.map((room) => room.id);

export const INITIAL_LIGHTS: Record<RoomId, boolean> = {
  living: true,
  kitchen: true,
  bedroom1: true,
  bedroom2: true,
  bathroom: true,
};

export const DEFAULT_DEVICES: DemoDevice[] = [
  { id: "switch:living", kind: "switch", roomId: "living" },
  { id: "lightSensor:bedroom1", kind: "lightSensor", roomId: "bedroom1" },
  { id: "gasSensor:kitchen", kind: "gasSensor", roomId: "kitchen" },
  { id: "smartLock:living", kind: "smartLock", roomId: "living" },
  { id: "curtain:living", kind: "curtain", roomId: "living" },
  { id: "ac:kitchen", kind: "ac", roomId: "kitchen" },
  { id: "camera:living", kind: "camera", roomId: "living" },
];

export function roomById(id: RoomId): RoomDefinition {
  return ROOMS.find((room) => room.id === id) ?? ROOMS[0]!;
}

export function deviceKey(kind: DeviceKind, roomId: RoomId): string {
  return `${kind}:${roomId}`;
}

export function initialDeviceState(kind: DeviceKind): DeviceState {
  switch (kind) {
    case "dimmer":
      return { on: true, brightness: 80 };
    case "plug":
      return { on: false };
    case "gasSensor":
    case "smokeSensor":
    case "waterLeakSensor":
    case "siren":
      return { alarm: false };
    case "camera":
      return { recording: false };
    case "curtain":
      return { open: 100 };
    case "ac":
      return { on: false, temperature: 24 };
    case "temperatureSensor":
      return { temperature: 24 };
    default:
      return {};
  }
}

export function initialDeviceStates(
  devices: DemoDevice[],
): Record<string, DeviceState> {
  return Object.fromEntries(
    devices.map((device) => [device.id, initialDeviceState(device.kind)]),
  );
}
