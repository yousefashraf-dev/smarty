"use client";

import { useState } from "react";
import {
  AirVent,
  Bath,
  BedDouble,
  Bell,
  BellRing,
  Blinds,
  Camera,
  ChevronLeft,
  CloudFog,
  DoorClosed,
  Droplets,
  Flame,
  House,
  Lamp,
  LockKeyhole,
  LockOpen,
  Minus,
  Moon,
  Play,
  Plus,
  Power,
  Radar,
  Scan,
  Siren,
  Sofa,
  Sparkles,
  Sun,
  SunMedium,
  Thermometer,
  ToggleRight,
  UtensilsCrossed,
  Video,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import {
  type DemoDevice,
  type DeviceKind,
  type DeviceState,
  type RoomId,
} from "@/lib/experience/data";
import { DEVICE_ICONS } from "@/components/experience/device-icons";

export type PhoneNotificationKind =
  | "motion"
  | "motionClear"
  | "light"
  | "switchOn"
  | "switchOff"
  | "dimmer"
  | "plugOn"
  | "plugOff"
  | "night"
  | "allOn"
  | "allOff"
  | "complete"
  | "gas"
  | "smoke"
  | "leak"
  | "doorOpen"
  | "doorClosed"
  | "locked"
  | "unlocked"
  | "camera"
  | "cameraOff"
  | "doorbell"
  | "siren"
  | "curtainOpen"
  | "curtainClose"
  | "acOn"
  | "acOff"
  | "temperature"
  | "arView";

export interface PhoneNotification {
  id: number;
  kind: PhoneNotificationKind;
  roomId?: RoomId;
  value?: string | number;
}

interface ActiveAlarm {
  id: string;
  kind: DeviceKind;
  roomId: RoomId;
}

const ROOM_ICONS: Record<RoomId, LucideIcon> = {
  living: Sofa,
  kitchen: UtensilsCrossed,
  bedroom1: BedDouble,
  bedroom2: BedDouble,
  bathroom: Bath,
};

const NOTIFICATION_ICONS: Record<PhoneNotificationKind, LucideIcon> = {
  motion: Radar,
  motionClear: Radar,
  light: SunMedium,
  switchOn: ToggleRight,
  switchOff: ToggleRight,
  dimmer: ToggleRight,
  plugOn: Power,
  plugOff: Power,
  night: Moon,
  allOn: Power,
  allOff: Power,
  complete: Sparkles,
  gas: Flame,
  smoke: CloudFog,
  leak: Droplets,
  doorOpen: DoorClosed,
  doorClosed: DoorClosed,
  locked: LockKeyhole,
  unlocked: LockOpen,
  camera: Video,
  cameraOff: Video,
  doorbell: BellRing,
  siren: Siren,
  curtainOpen: Blinds,
  curtainClose: Blinds,
  acOn: AirVent,
  acOff: AirVent,
  temperature: Thermometer,
  arView: Scan,
};

type PhoneTab = "home" | "devices" | "alerts";

export interface PhoneMockupProps {
  rooms: ReadonlyArray<{ id: RoomId; label: string }>;
  devices: DemoDevice[];
  lights: Record<RoomId, boolean>;
  deviceStates: Record<string, DeviceState>;
  doorOpen: boolean;
  doorLocked: boolean;
  nightMode: boolean;
  notifications: PhoneNotification[];
  activeAlarm: ActiveAlarm | null;
  arRoomId: RoomId | null;
  cameraRoomId: RoomId | null;
  onToggleRoom: (roomId: RoomId) => void;
  onAllOff: () => void;
  onAllOn: () => void;
  onTestDevice: (device: DemoDevice) => void;
  onRemoveDevice: (id: string) => void;
  onToggleLock: () => void;
  onSetCurtain: (device: DemoDevice, open: number) => void;
  onUpdateAc: (device: DemoDevice, patch: Partial<DeviceState>) => void;
  onToggleDevice: (device: DemoDevice) => void;
  onSilenceAlarm: () => void;
  onOpenCamera: (device: DemoDevice) => void;
  onOpenAr: (device: DemoDevice) => void;
  onCloseView: () => void;
}

function Toggle({ on, nightMode }: { on: boolean; nightMode: boolean }) {
  return (
    <span
      className={cn(
        "relative h-[18px] w-[30px] shrink-0 rounded-full transition-colors",
        on ? "bg-[#34c759]" : nightMode ? "bg-white/15" : "bg-[#d2d2d7]",
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] size-[14px] rounded-full bg-white shadow-sm transition-all",
          on ? "left-[14px]" : "left-[2px]",
        )}
      />
    </span>
  );
}

export function PhoneMockup({
  rooms,
  devices,
  lights,
  deviceStates,
  doorOpen,
  doorLocked,
  nightMode,
  notifications,
  activeAlarm,
  arRoomId,
  cameraRoomId,
  onToggleRoom,
  onAllOff,
  onAllOn,
  onTestDevice,
  onRemoveDevice,
  onToggleLock,
  onSetCurtain,
  onUpdateAc,
  onToggleDevice,
  onSilenceAlarm,
  onOpenCamera,
  onOpenAr,
  onCloseView,
}: PhoneMockupProps) {
  const t = useTranslations("experience");
  const [tab, setTab] = useState<PhoneTab>("home");
  const onCount = rooms.filter((room) => lights[room.id]).length;
  const viewRoomId = cameraRoomId ?? arRoomId;
  const viewMode = cameraRoomId ? "camera" : arRoomId ? "ar" : null;
  const viewRoom = viewRoomId
    ? rooms.find((room) => room.id === viewRoomId)
    : null;
  const viewDevices = viewRoomId
    ? devices.filter((device) => device.roomId === viewRoomId)
    : [];

  const lockDevice = devices.find((device) => device.kind === "smartLock");
  const curtainDevice = devices.find((device) => device.kind === "curtain");
  const acDevice = devices.find((device) => device.kind === "ac");
  const cameraDevice = devices.find((device) => device.kind === "camera");
  const viewCameraDevice =
    viewDevices.find((device) => device.kind === "camera") ?? cameraDevice;
  const arDevice = devices.find((device) => device.kind === "arView");
  const curtainOpen = curtainDevice
    ? (deviceStates[curtainDevice.id]?.open ?? 100)
    : 100;
  const acState = acDevice ? (deviceStates[acDevice.id] ?? {}) : {};

  const roomLabel = (roomId?: RoomId) =>
    roomId ? (rooms.find((room) => room.id === roomId)?.label ?? "") : "";

  const notificationText = (notification: PhoneNotification) =>
    t(`notifications.${notification.kind}`, {
      room: roomLabel(notification.roomId),
      value: notification.value ?? "",
    });

  const deviceStatus = (device: DemoDevice) => {
    const state = deviceStates[device.id] ?? {};
    switch (device.kind) {
      case "switch":
      case "dimmer":
        return lights[device.roomId]
          ? t("roomPanel.status.on")
          : t("roomPanel.status.off");
      case "plug":
        return state.on
          ? t("roomPanel.status.on")
          : t("roomPanel.status.off");
      case "smartLock":
        return doorLocked
          ? t("roomPanel.status.locked")
          : t("roomPanel.status.unlocked");
      case "curtain":
        return (state.open ?? 100) > 50
          ? t("roomPanel.status.open")
          : t("roomPanel.status.closed");
      case "ac":
        return state.on
          ? t("roomPanel.status.acOn", {
              value: state.temperature ?? 24,
            })
          : t("roomPanel.status.off");
      case "camera":
        return state.recording
          ? t("roomPanel.status.recording")
          : t("roomPanel.status.idle");
      case "gasSensor":
      case "smokeSensor":
      case "waterLeakSensor":
      case "siren":
        return state.alarm
          ? t("roomPanel.status.alarm")
          : t("roomPanel.status.clear");
      case "temperatureSensor":
        return t("roomPanel.status.temp", {
          value: state.temperature ?? 24,
        });
      case "doorSensor":
        return doorOpen
          ? t("roomPanel.status.open")
          : t("roomPanel.status.closed");
      default:
        return t("roomPanel.status.ready");
    }
  };

  const alarmIcon = activeAlarm
    ? activeAlarm.kind === "gasSensor"
      ? Flame
      : activeAlarm.kind === "smokeSensor"
        ? CloudFog
        : activeAlarm.kind === "waterLeakSensor"
          ? Droplets
          : Siren
    : Siren;

  const AlarmIcon = alarmIcon;

  const alarmNotificationKind: PhoneNotificationKind =
    activeAlarm?.kind === "gasSensor"
      ? "gas"
      : activeAlarm?.kind === "smokeSensor"
        ? "smoke"
        : activeAlarm?.kind === "waterLeakSensor"
          ? "leak"
          : "siren";

  return (
    <div className="mx-auto w-full max-w-[300px]">
      <div className="relative rounded-[2.75rem] border-[9px] border-[#1d1d1f] bg-[#1d1d1f] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.55)]">
        <div className="absolute left-1/2 top-2.5 z-20 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-black" />
        <div
          className={cn(
            "relative overflow-hidden rounded-[2.1rem] transition-colors duration-700",
            nightMode
              ? "bg-gradient-to-b from-[#101014] via-[#15151b] to-[#0a0a0d]"
              : "bg-gradient-to-b from-[#fbfbfd] via-[#f2f5fa] to-[#e9eef7]",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between px-5 pb-1 pt-3 text-[10px] font-semibold",
              nightMode ? "text-white/80" : "text-[#1d1d1f]",
            )}
          >
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <Wifi className="size-3" />
              <span className="inline-block h-2.5 w-4 rounded-[3px] border border-current">
                <span className="block h-full w-3/4 rounded-[1px] bg-current" />
              </span>
            </span>
          </div>

          {viewMode && viewRoom ? (
            <div className="px-3 pb-4 pt-1">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={onCloseView}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold",
                    nightMode
                      ? "bg-white/10 text-white"
                      : "bg-white text-[#1d1d1f] shadow-sm",
                  )}
                >
                  <ChevronLeft className="size-3" />
                  {t("phone.back")}
                </button>
                <span
                  className={cn(
                    "text-[10px] font-semibold",
                    nightMode ? "text-white/80" : "text-[#1d1d1f]",
                  )}
                >
                  {viewMode === "camera"
                    ? t("phone.camera.title")
                    : t("phone.ar.title")}{" "}
                  · {viewRoom.label}
                </span>
              </div>

              {activeAlarm && (
                <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#ff3b30] px-2.5 py-1.5 text-white">
                  <AlarmIcon className="size-3.5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate text-[8px] font-semibold">
                    {t(`notifications.${alarmNotificationKind}`, {
                      room: roomLabel(activeAlarm.roomId),
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={onSilenceAlarm}
                    className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[8px] font-bold text-[#ff3b30]"
                  >
                    {t("phone.silence")}
                  </button>
                </div>
              )}

              {viewMode === "camera" ? (
                <div className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f14]">
                  <div className="relative h-[300px] overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#28323d_0%,#0b0f14_70%)]">
                    <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:26px_26px]" />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-red-500/90 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-white">
                      <span className="size-1.5 animate-pulse rounded-full bg-white" />
                      {t("phone.camera.live")}
                    </div>
                    <div className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-[8px] font-medium text-white/80">
                      2.5K
                    </div>
                    <div className="absolute inset-0 grid place-items-center">
                      <div className="text-center text-white/80">
                        <Camera className="mx-auto size-12 opacity-50" />
                        <p className="mt-2 text-[11px] font-semibold">
                          {viewRoom.label}
                        </p>
                        <p className="mt-1 text-[8px] uppercase tracking-[0.18em] text-white/45">
                          {t("phone.camera.simulated")}
                        </p>
                      </div>
                    </div>
                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between text-[8px] text-white/60">
                      <span>9:41:07</span>
                      <span className="flex items-center gap-1">
                        <span className="size-1.5 rounded-full bg-red-500" />
                        REC
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-black/60 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-semibold text-white">
                        {viewRoom.label}
                      </p>
                      <p className="text-[8px] text-white/50">
                        {t("phone.camera.simulated")}
                      </p>
                    </div>
                    {viewCameraDevice && (
                      <button
                        type="button"
                        onClick={() => onToggleDevice(viewCameraDevice)}
                        className="rounded-full bg-white px-2.5 py-1 text-[9px] font-semibold text-[#1d1d1f]"
                      >
                        {deviceStates[viewCameraDevice.id]?.recording
                          ? t("phone.stop")
                          : t("phone.record")}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative mt-2 overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-b from-[#dfefff] via-[#eef6ff] to-[#f8fbff]">
                  <div className="relative h-[300px] overflow-hidden">
                    <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(0,113,227,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,113,227,0.12)_1px,transparent_1px)] [background-size:24px_24px]" />
                    <div className="absolute inset-x-0 top-1/2 h-px animate-pulse bg-[#0071e3]/40" />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-[#0071e3] px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-white">
                      <Scan className="size-2.5" />
                      {t("phone.ar.scanning")}
                    </div>
                    <div className="absolute inset-0 grid grid-cols-2 content-center gap-2 p-4">
                      {viewDevices.slice(0, 6).map((device) => {
                        const Icon = DEVICE_ICONS[device.kind];
                        return (
                          <div
                            key={device.id}
                            className="flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 px-2 py-1.5 shadow-sm backdrop-blur"
                          >
                            <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-[#0071e3]/10 text-[#0071e3]">
                              <Icon className="size-3" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[8px] font-semibold text-[#1d1d1f]">
                                {t(`devices.${device.kind}.name`)}
                              </span>
                              <span className="block truncate text-[7px] text-[#86868b]">
                                {deviceStatus(device)}
                              </span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {viewDevices.length === 0 && (
                      <div className="absolute inset-0 grid place-items-center px-6 text-center">
                        <p className="text-[10px] font-medium text-[#1d1d1f]/60">
                          {t("phone.ar.empty")}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="border-t border-white/60 bg-white/70 px-3 py-2">
                    <p className="text-[8px] leading-relaxed text-[#3a3a3c]">
                      {t("phone.ar.hint")}
                    </p>
                  </div>
                </div>
              )}

              {viewMode === "camera" && (
                <p className="mt-2 text-center text-[8px] text-muted-foreground">
                  {t("phone.camera.note")}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="px-4 pb-3 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className={cn(
                        "text-[9px] font-semibold uppercase tracking-[0.18em]",
                        nightMode ? "text-white/45" : "text-[#86868b]",
                      )}
                    >
                      {t("phone.appName")}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 flex items-center gap-1.5 text-[15px] font-semibold leading-tight",
                        nightMode ? "text-white" : "text-[#1d1d1f]",
                      )}
                    >
                      {t("phone.greeting")}
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                    </p>
                  </div>
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full",
                      nightMode
                        ? "bg-white/10 text-white"
                        : "bg-white text-[#0071e3] shadow-sm",
                    )}
                  >
                    <House className="size-4" />
                  </span>
                </div>

                {activeAlarm && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#ff3b30] px-2.5 py-2 text-white shadow-[0_10px_24px_-14px_rgba(255,59,48,0.9)]">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/20">
                      <AlarmIcon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[8px] font-bold uppercase tracking-[0.16em] text-white/70">
                        {t("phone.alarm")}
                      </span>
                      <span className="mt-0.5 block text-[9px] font-semibold leading-snug">
                        {t(`notifications.${alarmNotificationKind}`, {
                          room: roomLabel(activeAlarm.roomId),
                        })}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={onSilenceAlarm}
                      className="shrink-0 rounded-full bg-white px-2 py-1 text-[8px] font-bold text-[#ff3b30]"
                    >
                      {t("phone.silence")}
                    </button>
                  </div>
                )}

                <div
                  className={cn(
                    "mt-3 overflow-hidden rounded-2xl p-3 transition-colors duration-700",
                    nightMode
                      ? "bg-gradient-to-br from-[#1c1c24] to-[#111116] text-white ring-1 ring-white/10"
                      : "bg-gradient-to-br from-[#0071e3] to-[#0055b3] text-white shadow-[0_14px_30px_-16px_rgba(0,113,227,0.9)]",
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p
                        className={cn(
                          "text-[9px] font-medium",
                          nightMode ? "text-white/50" : "text-white/70",
                        )}
                      >
                        {t("phone.statusLabel")}
                      </p>
                      <p className="mt-0.5 text-[13px] font-semibold">
                        {t("phone.lightsOn", {
                          count: onCount,
                          total: rooms.length,
                        })}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "grid size-7 place-items-center rounded-full",
                        nightMode ? "bg-white/10" : "bg-white/20",
                      )}
                    >
                      {nightMode ? (
                        <Moon className="size-3.5" />
                      ) : (
                        <Sun className="size-3.5" />
                      )}
                    </span>
                  </div>
                  <div className="mt-2.5 flex gap-1.5">
                    <button
                      type="button"
                      onClick={onAllOff}
                      className={cn(
                        "flex-1 rounded-full py-1.5 text-[10px] font-semibold transition-colors",
                        nightMode
                          ? "bg-white/10 text-white hover:bg-white/20"
                          : "bg-white/20 text-white hover:bg-white/30",
                      )}
                    >
                      {t("phone.allOff")}
                    </button>
                    <button
                      type="button"
                      onClick={onAllOn}
                      className={cn(
                        "flex-1 rounded-full py-1.5 text-[10px] font-semibold transition-colors",
                        nightMode
                          ? "bg-white text-[#1d1d1f] hover:bg-white/90"
                          : "bg-white text-[#0071e3] hover:bg-white/90",
                      )}
                    >
                      {t("phone.allOn")}
                    </button>
                  </div>
                </div>

                <div className="mt-2 max-h-[330px] overflow-y-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {tab === "home" && (
                    <>
                      {(lockDevice ||
                        curtainDevice ||
                        acDevice ||
                        cameraDevice ||
                        arDevice) && (
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {lockDevice && (
                            <button
                              type="button"
                              onClick={onToggleLock}
                              className={cn(
                                "flex items-center gap-1.5 rounded-xl px-2 py-2 text-start transition-colors",
                                nightMode
                                  ? "bg-white/[0.06] hover:bg-white/[0.1]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white",
                              )}
                            >
                              <span
                                className={cn(
                                  "grid size-6 shrink-0 place-items-center rounded-lg",
                                  doorLocked
                                    ? "bg-emerald-100 text-emerald-600"
                                    : "bg-amber-100 text-amber-600",
                                )}
                              >
                                {doorLocked ? (
                                  <LockKeyhole className="size-3" />
                                ) : (
                                  <LockOpen className="size-3" />
                                )}
                              </span>
                              <span className="min-w-0">
                                <span
                                  className={cn(
                                    "block truncate text-[9px] font-semibold",
                                    nightMode
                                      ? "text-white/90"
                                      : "text-[#1d1d1f]",
                                  )}
                                >
                                  {t("devices.smartLock.name")}
                                </span>
                                <span
                                  className={cn(
                                    "block truncate text-[8px]",
                                    nightMode
                                      ? "text-white/40"
                                      : "text-[#86868b]",
                                  )}
                                >
                                  {doorLocked
                                    ? t("phone.lock")
                                    : t("phone.unlock")}
                                </span>
                              </span>
                            </button>
                          )}
                          {curtainDevice && (
                            <button
                              type="button"
                              onClick={() =>
                                onSetCurtain(
                                  curtainDevice,
                                  curtainOpen > 50 ? 0 : 100,
                                )
                              }
                              className={cn(
                                "flex items-center gap-1.5 rounded-xl px-2 py-2 text-start transition-colors",
                                nightMode
                                  ? "bg-white/[0.06] hover:bg-white/[0.1]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white",
                              )}
                            >
                              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                                <Blinds className="size-3" />
                              </span>
                              <span className="min-w-0">
                                <span
                                  className={cn(
                                    "block truncate text-[9px] font-semibold",
                                    nightMode
                                      ? "text-white/90"
                                      : "text-[#1d1d1f]",
                                  )}
                                >
                                  {t("devices.curtain.name")}
                                </span>
                                <span
                                  className={cn(
                                    "block truncate text-[8px]",
                                    nightMode
                                      ? "text-white/40"
                                      : "text-[#86868b]",
                                  )}
                                >
                                  {curtainOpen > 50
                                    ? t("phone.close")
                                    : t("phone.open")}
                                </span>
                              </span>
                            </button>
                          )}
                          {acDevice && (
                            <button
                              type="button"
                              onClick={() => onToggleDevice(acDevice)}
                              className={cn(
                                "flex items-center gap-1.5 rounded-xl px-2 py-2 text-start transition-colors",
                                nightMode
                                  ? "bg-white/[0.06] hover:bg-white/[0.1]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white",
                              )}
                            >
                              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-sky-100 text-sky-600">
                                <AirVent className="size-3" />
                              </span>
                              <span className="min-w-0">
                                <span
                                  className={cn(
                                    "block truncate text-[9px] font-semibold",
                                    nightMode
                                      ? "text-white/90"
                                      : "text-[#1d1d1f]",
                                  )}
                                >
                                  {t("devices.ac.name")}
                                </span>
                                <span
                                  className={cn(
                                    "block truncate text-[8px]",
                                    nightMode
                                      ? "text-white/40"
                                      : "text-[#86868b]",
                                  )}
                                >
                                  {acState.on
                                    ? `${acState.temperature ?? 24}°C`
                                    : t("phone.off")}
                                </span>
                              </span>
                            </button>
                          )}
                          {cameraDevice && (
                            <button
                              type="button"
                              onClick={() => onOpenCamera(cameraDevice)}
                              className={cn(
                                "flex items-center gap-1.5 rounded-xl px-2 py-2 text-start transition-colors",
                                nightMode
                                  ? "bg-white/[0.06] hover:bg-white/[0.1]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white",
                              )}
                            >
                              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-rose-100 text-rose-600">
                                <Video className="size-3" />
                              </span>
                              <span className="min-w-0">
                                <span
                                  className={cn(
                                    "block truncate text-[9px] font-semibold",
                                    nightMode
                                      ? "text-white/90"
                                      : "text-[#1d1d1f]",
                                  )}
                                >
                                  {t("devices.camera.name")}
                                </span>
                                <span
                                  className={cn(
                                    "block truncate text-[8px]",
                                    nightMode
                                      ? "text-white/40"
                                      : "text-[#86868b]",
                                  )}
                                >
                                  {t("phone.view")}
                                </span>
                              </span>
                            </button>
                          )}
                          {arDevice && (
                            <button
                              type="button"
                              onClick={() => onOpenAr(arDevice)}
                              className={cn(
                                "flex items-center gap-1.5 rounded-xl px-2 py-2 text-start transition-colors",
                                nightMode
                                  ? "bg-white/[0.06] hover:bg-white/[0.1]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white",
                              )}
                            >
                              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-cyan-100 text-cyan-600">
                                <Scan className="size-3" />
                              </span>
                              <span className="min-w-0">
                                <span
                                  className={cn(
                                    "block truncate text-[9px] font-semibold",
                                    nightMode
                                      ? "text-white/90"
                                      : "text-[#1d1d1f]",
                                  )}
                                >
                                  {t("devices.arView.name")}
                                </span>
                                <span
                                  className={cn(
                                    "block truncate text-[8px]",
                                    nightMode
                                      ? "text-white/40"
                                      : "text-[#86868b]",
                                  )}
                                >
                                  {t("phone.view")}
                                </span>
                              </span>
                            </button>
                          )}
                        </div>
                      )}

                      <div className="mt-2 space-y-1.5">
                        {rooms.map((room) => {
                          const Icon = ROOM_ICONS[room.id];
                          const roomDevices = devices.filter(
                            (device) => device.roomId === room.id,
                          );
                          const on = lights[room.id];
                          return (
                            <button
                              key={room.id}
                              type="button"
                              onClick={() => onToggleRoom(room.id)}
                              aria-pressed={on}
                              className={cn(
                                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors",
                                nightMode
                                  ? "bg-white/[0.06] hover:bg-white/[0.1]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white",
                              )}
                            >
                              <span
                                className={cn(
                                  "grid size-7 shrink-0 place-items-center rounded-lg",
                                  on
                                    ? "bg-amber-100 text-amber-600"
                                    : nightMode
                                      ? "bg-white/10 text-white/45"
                                      : "bg-[#f5f5f7] text-[#86868b]",
                                )}
                              >
                                <Icon className="size-3.5" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span
                                  className={cn(
                                    "block truncate text-[11px] font-semibold leading-tight",
                                    nightMode
                                      ? "text-white/90"
                                      : "text-[#1d1d1f]",
                                  )}
                                >
                                  {room.label}
                                </span>
                                <span
                                  className={cn(
                                    "mt-0.5 flex items-center gap-1 text-[8.5px]",
                                    nightMode
                                      ? "text-white/40"
                                      : "text-[#86868b]",
                                  )}
                                >
                                  {roomDevices.length > 0 ? (
                                    <>
                                      <Radar className="size-2.5" />
                                      {t("phone.devices", {
                                        count: roomDevices.length,
                                      })}
                                    </>
                                  ) : (
                                    t("phone.noDevices")
                                  )}
                                </span>
                              </span>
                              <Toggle on={on} nightMode={nightMode} />
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {tab === "devices" && (
                    <div className="mt-2 space-y-1.5">
                      {devices.length === 0 ? (
                        <p
                          className={cn(
                            "rounded-xl px-3 py-4 text-center text-[9px]",
                            nightMode
                              ? "bg-white/[0.06] text-white/40"
                              : "bg-white/70 text-[#86868b]",
                          )}
                        >
                          {t("phone.noDevicesPlaced")}
                        </p>
                      ) : (
                        devices.map((device) => {
                          const Icon = DEVICE_ICONS[device.kind];
                          const state = deviceStates[device.id] ?? {};
                          return (
                            <div
                              key={device.id}
                              className={cn(
                                "rounded-xl px-2.5 py-2",
                                nightMode
                                  ? "bg-white/[0.06]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
                              )}
                            >
                              <div className="flex items-center gap-2">
                                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                                  <Icon className="size-3.5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span
                                    className={cn(
                                      "block truncate text-[10px] font-semibold",
                                      nightMode
                                        ? "text-white/90"
                                        : "text-[#1d1d1f]",
                                    )}
                                  >
                                    {t(`devices.${device.kind}.name`)}
                                  </span>
                                  <span
                                    className={cn(
                                      "block truncate text-[8px]",
                                      nightMode
                                        ? "text-white/40"
                                        : "text-[#86868b]",
                                    )}
                                  >
                                    {roomLabel(device.roomId)} ·{" "}
                                    {deviceStatus(device)}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onTestDevice(device)}
                                  title={t("phone.test")}
                                  aria-label={t("phone.test")}
                                  className={cn(
                                    "grid size-6 shrink-0 place-items-center rounded-lg border",
                                    nightMode
                                      ? "border-white/15 text-white/70 hover:bg-white/10"
                                      : "border-[#d2d2d7] text-[#0071e3] hover:bg-[#f5f5f7]",
                                  )}
                                >
                                  <Play className="size-3 fill-current" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRemoveDevice(device.id)}
                                  title={t("phone.remove")}
                                  aria-label={t("phone.remove")}
                                  className={cn(
                                    "grid size-6 shrink-0 place-items-center rounded-lg",
                                    nightMode
                                      ? "text-white/40 hover:bg-white/10"
                                      : "text-[#86868b] hover:bg-[#f5f5f7]",
                                  )}
                                >
                                  <X className="size-3" />
                                </button>
                              </div>

                              <div className="mt-1.5 flex items-center justify-end gap-1">
                                {(device.kind === "switch" ||
                                  device.kind === "dimmer" ||
                                  device.kind === "plug") && (
                                  <button
                                    type="button"
                                    onClick={() => onToggleDevice(device)}
                                    className="flex items-center gap-1 rounded-full bg-white/10 px-1.5 py-0.5"
                                  >
                                    <Toggle
                                      on={
                                        device.kind === "plug"
                                          ? Boolean(state.on)
                                          : lights[device.roomId]
                                      }
                                      nightMode={nightMode}
                                    />
                                  </button>
                                )}
                                {device.kind === "smartLock" && (
                                  <button
                                    type="button"
                                    onClick={onToggleLock}
                                    className={cn(
                                      "rounded-full px-2 py-0.5 text-[8px] font-semibold",
                                      doorLocked
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-amber-100 text-amber-700",
                                    )}
                                  >
                                    {doorLocked
                                      ? t("phone.unlock")
                                      : t("phone.lock")}
                                  </button>
                                )}
                                {device.kind === "curtain" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onSetCurtain(
                                        device,
                                        (state.open ?? 100) > 50 ? 0 : 100,
                                      )
                                    }
                                    className="rounded-full bg-[#0071e3]/10 px-2 py-0.5 text-[8px] font-semibold text-[#0071e3]"
                                  >
                                    {(state.open ?? 100) > 50
                                      ? t("phone.close")
                                      : t("phone.open")}
                                  </button>
                                )}
                                {device.kind === "ac" && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateAc(device, {
                                          temperature: Math.max(
                                            16,
                                            (state.temperature ?? 24) - 1,
                                          ),
                                        })
                                      }
                                      aria-label={t("phone.tempDown")}
                                      className="grid size-5 place-items-center rounded-full bg-[#0071e3]/10 text-[#0071e3]"
                                    >
                                      <Minus className="size-2.5" />
                                    </button>
                                    <span className="min-w-7 text-center text-[9px] font-semibold">
                                      {state.temperature ?? 24}°
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateAc(device, {
                                          temperature: Math.min(
                                            30,
                                            (state.temperature ?? 24) + 1,
                                          ),
                                        })
                                      }
                                      aria-label={t("phone.tempUp")}
                                      className="grid size-5 place-items-center rounded-full bg-[#0071e3]/10 text-[#0071e3]"
                                    >
                                      <Plus className="size-2.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onToggleDevice(device)}
                                      className={cn(
                                        "ms-1 rounded-full px-2 py-0.5 text-[8px] font-semibold",
                                        state.on
                                          ? "bg-emerald-100 text-emerald-700"
                                          : "bg-[#f5f5f7] text-[#86868b]",
                                      )}
                                    >
                                      {state.on
                                        ? t("phone.on")
                                        : t("phone.off")}
                                    </button>
                                  </div>
                                )}
                                {device.kind === "camera" && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenCamera(device)}
                                    className="rounded-full bg-[#0071e3]/10 px-2 py-0.5 text-[8px] font-semibold text-[#0071e3]"
                                  >
                                    {t("phone.view")}
                                  </button>
                                )}
                                {device.kind === "arView" && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenAr(device)}
                                    className="rounded-full bg-[#0071e3]/10 px-2 py-0.5 text-[8px] font-semibold text-[#0071e3]"
                                  >
                                    {t("phone.view")}
                                  </button>
                                )}
                                {device.kind === "doorbell" && (
                                  <button
                                    type="button"
                                    onClick={() => onTestDevice(device)}
                                    className="rounded-full bg-[#0071e3]/10 px-2 py-0.5 text-[8px] font-semibold text-[#0071e3]"
                                  >
                                    {t("phone.ring")}
                                  </button>
                                )}
                                {(device.kind === "gasSensor" ||
                                  device.kind === "smokeSensor" ||
                                  device.kind === "waterLeakSensor" ||
                                  device.kind === "siren") &&
                                  state.alarm && (
                                    <button
                                      type="button"
                                      onClick={onSilenceAlarm}
                                      className="rounded-full bg-red-100 px-2 py-0.5 text-[8px] font-semibold text-red-600"
                                    >
                                      {t("phone.silence")}
                                    </button>
                                  )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {tab === "alerts" && (
                    <div className="mt-2 space-y-1.5">
                      {notifications.length === 0 ? (
                        <p
                          className={cn(
                            "rounded-xl px-3 py-4 text-center text-[9px]",
                            nightMode
                              ? "bg-white/[0.06] text-white/40"
                              : "bg-white/70 text-[#86868b]",
                          )}
                        >
                          {t("phone.noActivity")}
                        </p>
                      ) : (
                        notifications.map((notification) => {
                          const Icon = NOTIFICATION_ICONS[notification.kind];
                          return (
                            <div
                              key={notification.id}
                              className={cn(
                                "flex items-start gap-2 rounded-xl px-2.5 py-2",
                                nightMode
                                  ? "bg-white/[0.06]"
                                  : "bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
                              )}
                            >
                              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-[#0071e3]/10 text-[#0071e3]">
                                <Icon className="size-3" />
                              </span>
                              <span
                                className={cn(
                                  "text-[9px] leading-snug",
                                  nightMode
                                    ? "text-white/75"
                                    : "text-[#3a3a3c]",
                                )}
                              >
                                {notificationText(notification)}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div
                className={cn(
                  "flex items-center justify-around border-t px-4 py-2.5 text-[8px] font-medium",
                  nightMode
                    ? "border-white/10 bg-black/30 text-white/40"
                    : "border-black/5 bg-white/70 text-[#86868b]",
                )}
              >
                <button
                  type="button"
                  onClick={() => setTab("home")}
                  className={cn(
                    "flex flex-col items-center gap-1",
                    tab === "home" && "text-[#0071e3]",
                  )}
                >
                  <House className="size-3.5" />
                  {t("phone.tabHome")}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("devices")}
                  className={cn(
                    "flex flex-col items-center gap-1",
                    tab === "devices" && "text-[#0071e3]",
                  )}
                >
                  <Lamp className="size-3.5" />
                  {t("phone.tabDevices")}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("alerts")}
                  className={cn(
                    "flex flex-col items-center gap-1",
                    tab === "alerts" && "text-[#0071e3]",
                  )}
                >
                  <Bell className="size-3.5" />
                  {t("phone.tabAlerts")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-muted-foreground">
        {t("phone.caption")}
      </p>
    </div>
  );
}
