"use client";

import {
  AirVent,
  BellRing,
  Blinds,
  Camera,
  CloudFog,
  DoorClosed,
  Droplets,
  Flame,
  Lamp,
  LockKeyhole,
  Plug,
  Radar,
  Scan,
  Siren,
  SlidersHorizontal,
  SunMedium,
  Thermometer,
  ToggleRight,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { DeviceKind } from "@/lib/experience/data";

export const DEVICE_ICONS: Record<DeviceKind, LucideIcon> = {
  switch: ToggleRight,
  dimmer: SlidersHorizontal,
  plug: Plug,
  motionSensor: Radar,
  lightSensor: SunMedium,
  doorSensor: DoorClosed,
  gasSensor: Flame,
  smokeSensor: CloudFog,
  waterLeakSensor: Droplets,
  temperatureSensor: Thermometer,
  smartLock: LockKeyhole,
  camera: Camera,
  doorbell: BellRing,
  siren: Siren,
  curtain: Blinds,
  ac: AirVent,
  arView: Scan,
};

export const DEVICE_ICON_FALLBACK = Lamp;
export const DEVICE_VIDEO_ICON = Video;
