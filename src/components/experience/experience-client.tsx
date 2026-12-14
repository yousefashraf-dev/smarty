"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Info,
  Lightbulb,
  Moon,
  MousePointerClick,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Sun,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_DEVICES,
  DEVICE_KINDS,
  INITIAL_LIGHTS,
  ROOMS,
  deviceKey,
  initialDeviceState,
  initialDeviceStates,
  type DemoDevice,
  type DeviceKind,
  type DeviceState,
  type RoomId,
} from "@/lib/experience/data";
import { DevicePalette } from "@/components/experience/device-palette";
import { DEVICE_ICONS } from "@/components/experience/device-icons";
import {
  PhoneMockup,
  type PhoneNotification,
  type PhoneNotificationKind,
} from "@/components/experience/phone-mockup";
import { SceneGuard } from "@/components/experience/scene-guard";

const ExperienceScene = dynamic(
  () =>
    import("@/components/experience/experience-scene").then(
      (module) => module.ExperienceScene,
    ),
  {
    ssr: false,
  },
);

type StatusKey = "idle" | "placing" | "testing" | "complete" | "empty";

interface ActiveAlarm {
  id: string;
  kind: DeviceKind;
  roomId: RoomId;
}

const ALL_OFF: Record<RoomId, boolean> = {
  living: false,
  kitchen: false,
  bedroom1: false,
  bedroom2: false,
  bathroom: false,
};

const ALL_ON: Record<RoomId, boolean> = {
  living: true,
  kitchen: true,
  bedroom1: true,
  bedroom2: true,
  bathroom: true,
};

export function ExperienceClient() {
  const t = useTranslations("experience");

  const [devices, setDevices] = useState<DemoDevice[]>(DEFAULT_DEVICES);
  const [lights, setLights] = useState<Record<RoomId, boolean>>({
    ...INITIAL_LIGHTS,
  });
  const [deviceStates, setDeviceStates] = useState<Record<string, DeviceState>>(
    () => initialDeviceStates(DEFAULT_DEVICES),
  );
  const [doorOpen, setDoorOpen] = useState(false);
  const [doorLocked, setDoorLocked] = useState(true);
  const [activeAlarm, setActiveAlarm] = useState<ActiveAlarm | null>(null);
  const [nightMode, setNightMode] = useState(false);
  const [activeKind, setActiveKind] = useState<DeviceKind | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomId | null>("living");
  const [hoveredRoom, setHoveredRoom] = useState<RoomId | null>(null);
  const [testing, setTesting] = useState(false);
  const [testingDeviceId, setTestingDeviceId] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusKey>("idle");
  const [activeEvent, setActiveEvent] = useState<PhoneNotification | null>(null);
  const [notifications, setNotifications] = useState<PhoneNotification[]>([]);
  const [arRoomId, setArRoomId] = useState<RoomId | null>(null);
  const [cameraRoomId, setCameraRoomId] = useState<RoomId | null>(null);
  const notificationId = useRef(0);
  const runRef = useRef(0);
  const doorTimer = useRef<number | null>(null);

  const rooms = useMemo(
    () =>
      ROOMS.map((room) => ({
        id: room.id,
        label: t(`rooms.${room.id}`),
      })),
    [t],
  );

  const labels = useMemo(
    () =>
      Object.fromEntries(rooms.map((room) => [room.id, room.label])) as Record<
        RoomId,
        string
      >,
    [rooms],
  );

  const deviceLabels = useMemo(
    () =>
      Object.fromEntries(
        DEVICE_KINDS.map((kind) => [kind, t(`devices.${kind}.name`)]),
      ) as Record<DeviceKind, string>,
    [t],
  );

  const pushNotification = useCallback(
    (
      kind: PhoneNotificationKind,
      roomId?: RoomId,
      value?: string | number,
    ) => {
      notificationId.current += 1;
      const entry: PhoneNotification = {
        id: notificationId.current,
        kind,
        roomId,
        value,
      };
      setNotifications((current) => [entry, ...current].slice(0, 12));
      setActiveEvent(entry);
      return entry;
    },
    [],
  );

  const patchDeviceState = useCallback(
    (id: string, patch: Partial<DeviceState>) => {
      setDeviceStates((current) => ({
        ...current,
        [id]: { ...(current[id] ?? {}), ...patch },
      }));
    },
    [],
  );

  const toggleLight = useCallback(
    (roomId: RoomId, notify = true) => {
      const next = !lights[roomId];
      setLights((current) => ({ ...current, [roomId]: next }));
      if (notify) pushNotification(next ? "switchOn" : "switchOff", roomId);
      setStatus("idle");
    },
    [lights, pushNotification],
  );

  const addDevice = useCallback(
    (kind: DeviceKind, roomId: RoomId) => {
      const id = deviceKey(kind, roomId);
      setDevices((current) => {
        if (current.some((device) => device.id === id)) return current;
        return [...current, { id, kind, roomId }];
      });
      setDeviceStates((current) =>
        current[id]
          ? current
          : { ...current, [id]: initialDeviceState(kind) },
      );
      setSelectedRoom(roomId);
      setStatus("idle");
    },
    [],
  );

  const removeDevice = useCallback((id: string) => {
    setDevices((current) => current.filter((device) => device.id !== id));
    setDeviceStates((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    setActiveAlarm((current) => (current?.id === id ? null : current));
    setCameraRoomId(null);
    setArRoomId(null);
  }, []);

  const handleRoomClick = useCallback(
    (roomId: RoomId) => {
      setSelectedRoom(roomId);
      if (testing) return;

      if (!activeKind) {
        toggleLight(roomId);
        return;
      }

      addDevice(activeKind, roomId);
    },
    [activeKind, addDevice, testing, toggleLight],
  );

  const stopTest = useCallback(() => {
    runRef.current += 1;
    setTesting(false);
    setTestingDeviceId(null);
    setActiveEvent(null);
    setStatus("idle");
  }, []);

  const applyDeviceEffect = useCallback(
    async (device: DemoDevice, run: number, scenario = false) => {
      const id = device.id;
      const roomId = device.roomId;
      const state = deviceStates[id] ?? {};
      const alive = () => runRef.current === run;
      const wait = (ms: number) =>
        new Promise<void>((resolve) => {
          if (typeof window !== "undefined") {
            window.setTimeout(resolve, ms);
          } else {
            resolve();
          }
        });
      const notify = (kind: PhoneNotificationKind, value?: string | number) =>
        pushNotification(kind, roomId, value);

      switch (device.kind) {
        case "switch": {
          const next = scenario ? true : !lights[roomId];
          setLights((current) => ({ ...current, [roomId]: next }));
          notify(next ? "switchOn" : "switchOff");
          await wait(scenario ? 700 : 1100);
          break;
        }
        case "dimmer": {
          setLights((current) => ({ ...current, [roomId]: true }));
          notify("dimmer");
          await wait(scenario ? 700 : 1100);
          break;
        }
        case "plug": {
          const next = scenario ? true : !(state.on ?? false);
          patchDeviceState(id, { on: next });
          notify(next ? "plugOn" : "plugOff");
          await wait(scenario ? 700 : 1100);
          break;
        }
        case "motionSensor": {
          setLights((current) => ({ ...current, [roomId]: true }));
          notify("motion");
          await wait(scenario ? 900 : 1600);
          if (!alive()) return;
          setLights((current) => ({ ...current, [roomId]: false }));
          notify("motionClear");
          await wait(350);
          break;
        }
        case "lightSensor": {
          setLights((current) => ({ ...current, [roomId]: true }));
          notify("light");
          await wait(scenario ? 900 : 1400);
          break;
        }
        case "doorSensor": {
          setDoorOpen(true);
          notify("doorOpen");
          await wait(1400);
          if (!alive()) return;
          setDoorOpen(false);
          notify("doorClosed");
          await wait(350);
          break;
        }
        case "gasSensor":
        case "smokeSensor":
        case "waterLeakSensor": {
          patchDeviceState(id, { alarm: true });
          setActiveAlarm({ id, kind: device.kind, roomId });
          notify(
            device.kind === "gasSensor"
              ? "gas"
              : device.kind === "smokeSensor"
                ? "smoke"
                : "leak",
          );
          await wait(1400);
          break;
        }
        case "temperatureSensor": {
          const value = 22 + Math.round(Math.random() * 6);
          patchDeviceState(id, { temperature: value });
          notify("temperature", value);
          await wait(scenario ? 800 : 1200);
          break;
        }
        case "smartLock": {
          const nextLocked = scenario ? false : !doorLocked;
          setDoorLocked(nextLocked);
          setDoorOpen(!nextLocked);
          notify(nextLocked ? "locked" : "unlocked");
          await wait(1600);
          if (!alive()) return;
          if (!nextLocked) setDoorOpen(false);
          break;
        }
        case "camera": {
          const next = scenario ? true : !(state.recording ?? false);
          patchDeviceState(id, { recording: next });
          notify(next ? "camera" : "cameraOff");
          setCameraRoomId(next ? roomId : null);
          await wait(scenario ? 900 : 1200);
          break;
        }
        case "doorbell": {
          notify("doorbell");
          setCameraRoomId(roomId);
          await wait(1200);
          break;
        }
        case "siren": {
          patchDeviceState(id, { alarm: true });
          setActiveAlarm({ id, kind: "siren", roomId });
          notify("siren");
          await wait(1200);
          break;
        }
        case "curtain": {
          const currentOpen = state.open ?? 100;
          const next = scenario ? 0 : currentOpen > 50 ? 0 : 100;
          patchDeviceState(id, { open: next });
          notify(next === 0 ? "curtainClose" : "curtainOpen");
          await wait(scenario ? 1400 : 1800);
          break;
        }
        case "ac": {
          const next = scenario ? true : !(state.on ?? false);
          patchDeviceState(id, {
            on: next,
            temperature: state.temperature ?? 24,
          });
          notify(next ? "acOn" : "acOff");
          await wait(scenario ? 900 : 1200);
          break;
        }
        case "arView": {
          setArRoomId(roomId);
          notify("arView");
          await wait(1200);
          break;
        }
        default:
          break;
      }
    },
    [
      deviceStates,
      doorLocked,
      lights,
      patchDeviceState,
      pushNotification,
    ],
  );

  const testDevice = useCallback(
    async (device: DemoDevice) => {
      if (testing) runRef.current += 1;
      const run = ++runRef.current;
      setTesting(true);
      setTestingDeviceId(device.id);
      setStatus("testing");
      setActiveKind(null);
      setActiveEvent(null);
      await applyDeviceEffect(device, run, false);
      if (runRef.current !== run) return;
      setTesting(false);
      setTestingDeviceId(null);
      setStatus("idle");
    },
    [applyDeviceEffect, testing],
  );

  const runScenario = useCallback(async () => {
    if (testing) {
      stopTest();
      return;
    }

    if (devices.length === 0) {
      setStatus("empty");
      return;
    }

    const run = ++runRef.current;
    const alive = () => runRef.current === run;
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        if (typeof window !== "undefined") {
          window.setTimeout(resolve, ms);
        } else {
          resolve();
        }
      });

    setTesting(true);
    setStatus("testing");
    setActiveKind(null);
    setNightMode(true);
    setLights({ ...ALL_OFF });
    setNotifications([]);
    setActiveAlarm(null);
    setCameraRoomId(null);
    setArRoomId(null);
    setActiveEvent(pushNotification("night"));
    await wait(900);
    if (!alive()) return;

    for (const device of devices) {
      if (!alive()) return;
      setSelectedRoom(device.roomId);
      await applyDeviceEffect(device, run, true);
      if (!alive()) return;
      await wait(450);
    }

    if (!alive()) return;
    setCameraRoomId(null);
    setArRoomId(null);
    setLights({ ...ALL_ON });
    setTesting(false);
    setTestingDeviceId(null);
    setStatus("complete");
    setActiveEvent(pushNotification("complete"));
  }, [applyDeviceEffect, devices, pushNotification, stopTest, testing]);

  const resetDemo = useCallback(() => {
    runRef.current += 1;
    if (doorTimer.current !== null) {
      window.clearTimeout(doorTimer.current);
      doorTimer.current = null;
    }
    setDevices(DEFAULT_DEVICES);
    setLights({ ...INITIAL_LIGHTS });
    setDeviceStates(initialDeviceStates(DEFAULT_DEVICES));
    setDoorOpen(false);
    setDoorLocked(true);
    setActiveAlarm(null);
    setNightMode(false);
    setActiveKind(null);
    setSelectedRoom("living");
    setTesting(false);
    setTestingDeviceId(null);
    setStatus("idle");
    setActiveEvent(null);
    setNotifications([]);
    setArRoomId(null);
    setCameraRoomId(null);
  }, []);

  const allOff = useCallback(() => {
    setLights({ ...ALL_OFF });
    pushNotification("allOff");
  }, [pushNotification]);

  const allOn = useCallback(() => {
    setLights({ ...ALL_ON });
    pushNotification("allOn");
  }, [pushNotification]);

  const silenceAlarm = useCallback(() => {
    setActiveAlarm(null);
    setDeviceStates((current) => {
      const next = { ...current };
      for (const device of devices) {
        if (next[device.id]?.alarm) {
          next[device.id] = { ...next[device.id], alarm: false };
        }
      }
      return next;
    });
    setStatus("idle");
  }, [devices]);

  const toggleLock = useCallback(() => {
    if (doorTimer.current !== null) {
      window.clearTimeout(doorTimer.current);
      doorTimer.current = null;
    }
    const nextLocked = !doorLocked;
    setDoorLocked(nextLocked);
    setDoorOpen(!nextLocked);
    if (!nextLocked) {
      doorTimer.current = window.setTimeout(() => {
        setDoorOpen(false);
        doorTimer.current = null;
      }, 1800);
    }
    pushNotification(nextLocked ? "locked" : "unlocked", "living");
  }, [doorLocked, pushNotification]);

  const setCurtain = useCallback(
    (device: DemoDevice, open: number) => {
      patchDeviceState(device.id, { open });
      pushNotification(
        open === 0 ? "curtainClose" : "curtainOpen",
        device.roomId,
      );
    },
    [patchDeviceState, pushNotification],
  );

  const updateAc = useCallback(
    (device: DemoDevice, patch: Partial<DeviceState>) => {
      patchDeviceState(device.id, patch);
    },
    [patchDeviceState],
  );

  const toggleDevice = useCallback(
    (device: DemoDevice) => {
      const state = deviceStates[device.id] ?? {};
      switch (device.kind) {
        case "switch":
        case "dimmer":
          toggleLight(device.roomId);
          break;
        case "plug": {
          const next = !(state.on ?? false);
          patchDeviceState(device.id, { on: next });
          pushNotification(next ? "plugOn" : "plugOff", device.roomId);
          break;
        }
        case "smartLock":
          toggleLock();
          break;
        case "camera": {
          const next = !(state.recording ?? false);
          patchDeviceState(device.id, { recording: next });
          pushNotification(next ? "camera" : "cameraOff", device.roomId);
          setCameraRoomId(next ? device.roomId : null);
          break;
        }
        case "siren": {
          const next = !(state.alarm ?? false);
          patchDeviceState(device.id, { alarm: next });
          if (next) {
            setActiveAlarm({
              id: device.id,
              kind: "siren",
              roomId: device.roomId,
            });
            pushNotification("siren", device.roomId);
          } else {
            setActiveAlarm(null);
          }
          break;
        }
        case "curtain": {
          const open = state.open ?? 100;
          setCurtain(device, open > 50 ? 0 : 100);
          break;
        }
        case "ac": {
          const next = !(state.on ?? false);
          patchDeviceState(device.id, {
            on: next,
            temperature: state.temperature ?? 24,
          });
          pushNotification(next ? "acOn" : "acOff", device.roomId);
          break;
        }
        case "doorbell":
          pushNotification("doorbell", device.roomId);
          setCameraRoomId(device.roomId);
          break;
        case "arView":
          setArRoomId(device.roomId);
          pushNotification("arView", device.roomId);
          break;
        default:
          break;
      }
    },
    [
      deviceStates,
      patchDeviceState,
      pushNotification,
      setCurtain,
      toggleLight,
      toggleLock,
    ],
  );

  const openCamera = useCallback((device: DemoDevice) => {
    setCameraRoomId(device.roomId);
  }, []);

  const openAr = useCallback((device: DemoDevice) => {
    setArRoomId(device.roomId);
  }, []);

  const closeView = useCallback(() => {
    setCameraRoomId(null);
    setArRoomId(null);
  }, []);

  const selectedRoomDevices = selectedRoom
    ? devices.filter((device) => device.roomId === selectedRoom)
    : [];
  const selectedRoomLabel = selectedRoom ? labels[selectedRoom] : "";

  const statusText = useMemo(() => {
    if (activeEvent) {
      return activeEvent.roomId
        ? t(`notifications.${activeEvent.kind}`, {
            room: labels[activeEvent.roomId],
            value: activeEvent.value ?? "",
          })
        : t(`notifications.${activeEvent.kind}`, {
            value: activeEvent.value ?? "",
          });
    }
    if (status === "empty") return t("status.empty");
    if (status === "complete") return t("status.complete");
    if (status === "testing") return t("status.testing");
    if (activeKind) {
      return t("status.placing", { device: deviceLabels[activeKind] });
    }
    return t("status.idle");
  }, [activeEvent, activeKind, deviceLabels, labels, status, t]);

  const deviceStatusText = useCallback(
    (device: DemoDevice) => {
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
        case "arView":
          return t("roomPanel.status.ready");
        default:
          return t("roomPanel.status.ready");
      }
    },
    [deviceStates, doorLocked, doorOpen, lights, t],
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-white/70 p-2.5 shadow-soft backdrop-blur-sm">
          <div className="flex flex-1 flex-wrap items-center gap-1.5">
            <span className="inline-flex h-10 items-center gap-2 rounded-full border border-border/80 bg-white px-3.5 text-xs font-semibold text-brand-deep">
              <Sparkles className="size-4 text-brand-500" />
              {t("library.deviceCount", { count: devices.length })}
            </span>
            {activeKind && (
              <span className="inline-flex h-10 items-center gap-2 rounded-full border border-brand-300 bg-brand-50 px-3.5 text-xs font-semibold text-brand-deep">
                <MousePointerClick className="size-4" />
                {t("status.placing", {
                  device: deviceLabels[activeKind],
                })}
                <button
                  type="button"
                  onClick={() => setActiveKind(null)}
                  aria-label={t("library.cancel")}
                  className="grid size-5 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-1.5 sm:w-auto">
            <div className="flex rounded-full border border-border/80 bg-white p-0.5">
              <button
                type="button"
                aria-pressed={!nightMode}
                onClick={() => setNightMode(false)}
                className={cn(
                  "flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors",
                  !nightMode
                    ? "bg-brand-50 text-brand-deep"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Sun className="size-3.5" />
                {t("controls.day")}
              </button>
              <button
                type="button"
                aria-pressed={nightMode}
                onClick={() => setNightMode(true)}
                className={cn(
                  "flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors",
                  nightMode
                    ? "bg-brand-deep text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Moon className="size-3.5" />
                {t("controls.night")}
              </button>
            </div>
            <label className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-border/80 bg-white ps-3 pe-2 text-[11px] font-semibold text-brand-deep">
              <Play className="size-3 shrink-0 fill-current text-brand-600" />
              <select
                value=""
                disabled={devices.length === 0 || testing}
                onChange={(event) => {
                  const device = devices.find(
                    (item) => item.id === event.target.value,
                  );
                  if (device) void testDevice(device);
                }}
                aria-label={t("controls.testDevice")}
                title={t("controls.testDevice")}
                className="h-8 max-w-[9.5rem] cursor-pointer appearance-none bg-transparent pe-1 text-[11px] font-semibold text-brand-deep outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">{t("controls.testDevice")}</option>
                {devices.map((device) => (
                  <option key={device.id} value={device.id}>
                    {deviceLabels[device.kind]} · {labels[device.roomId]}
                  </option>
                ))}
              </select>
            </label>
            <Button
              type="button"
              size="sm"
              variant={testing ? "destructive" : "default"}
              onClick={() => void runScenario()}
              className="h-9 gap-1.5 px-3.5"
            >
              {testing ? (
                <Square className="size-3.5 fill-current" />
              ) : (
                <Play className="size-3.5 fill-current" />
              )}
              {testing ? t("controls.stop") : t("controls.test")}
            </Button>
            <button
              type="button"
              onClick={resetDemo}
              aria-label={t("controls.reset")}
              title={t("controls.reset")}
              className="grid size-9 place-items-center rounded-full border border-border/80 bg-white text-muted-foreground transition-colors hover:border-brand-300 hover:text-brand-700"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>
        </div>

        <div
          className={cn(
            "relative overflow-hidden rounded-3xl border border-border/70 shadow-lift transition-colors duration-700",
            nightMode
              ? "bg-[radial-gradient(circle_at_50%_30%,#2a2f3d_0%,#171a22_58%,#0f1116_100%)]"
              : "bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f0f3f8_58%,#e7ebf2_100%)]",
          )}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 sm:p-4">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur",
                nightMode
                  ? "border-white/15 bg-black/35 text-white/80"
                  : "border-white/70 bg-white/75 text-brand-deep",
              )}
            >
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
              {t("scene.live")}
            </span>
            <span
              className={cn(
                "max-w-[70%] rounded-full border px-3 py-1 text-[10px] font-medium backdrop-blur transition-opacity",
                nightMode
                  ? "border-white/15 bg-black/35 text-white/80"
                  : "border-white/70 bg-white/75 text-muted-ink",
              )}
              aria-live="polite"
            >
              {statusText}
            </span>
          </div>

          <div className="h-[400px] w-full sm:h-[500px] lg:h-[560px]">
            <SceneGuard nightMode={nightMode}>
              <ExperienceScene
                labels={labels}
                devices={devices}
                lights={lights}
                deviceStates={deviceStates}
                doorOpen={doorOpen}
                doorLocked={doorLocked}
                nightMode={nightMode}
                activeKind={activeKind}
                hoveredRoom={hoveredRoom}
                selectedRoom={selectedRoom}
                deviceLabels={deviceLabels}
                onRoomClick={handleRoomClick}
                onRoomHover={setHoveredRoom}
              />
            </SceneGuard>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur",
                nightMode
                  ? "border-white/15 bg-black/35 text-white/75"
                  : "border-white/70 bg-white/75 text-muted-ink",
              )}
            >
              {activeKind ? (
                <>
                  <MousePointerClick className="size-3" />
                  {t("scene.placementHint", {
                    device: deviceLabels[activeKind],
                  })}
                </>
              ) : (
                <>
                  <Info className="size-3" />
                  {t("scene.hint")}
                </>
              )}
            </span>
            <span
              className={cn(
                "rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur",
                nightMode
                  ? "border-white/15 bg-black/35 text-white/75"
                  : "border-white/70 bg-white/75 text-muted-ink",
              )}
            >
              {t("scene.devicesPlaced", { count: devices.length })}
            </span>
          </div>
        </div>

      </div>

      <aside className="space-y-4 xl:sticky xl:top-24 xl:col-start-2 xl:row-start-1">
        <PhoneMockup
          rooms={rooms}
          devices={devices}
          lights={lights}
          deviceStates={deviceStates}
          doorOpen={doorOpen}
          doorLocked={doorLocked}
          nightMode={nightMode}
          notifications={notifications}
          activeAlarm={activeAlarm}
          arRoomId={arRoomId}
          cameraRoomId={cameraRoomId}
          onToggleRoom={(roomId) => toggleLight(roomId)}
          onAllOff={allOff}
          onAllOn={allOn}
          onTestDevice={(device) => void testDevice(device)}
          onRemoveDevice={removeDevice}
          onToggleLock={toggleLock}
          onSetCurtain={setCurtain}
          onUpdateAc={updateAc}
          onToggleDevice={toggleDevice}
          onSilenceAlarm={silenceAlarm}
          onOpenCamera={openCamera}
          onOpenAr={openAr}
          onCloseView={closeView}
        />

        <div className="rounded-2xl border border-border/70 bg-white/65 p-4 text-xs leading-relaxed text-muted-foreground">
          <p className="flex items-center gap-1.5 font-semibold text-brand-deep">
            <Sparkles className="size-3.5 text-brand-500" />
            {t("aside.title")}
          </p>
          <p className="mt-1.5">{t("aside.description")}</p>
          <p className="mt-2 flex items-start gap-1.5 text-[11px]">
            <Info className="mt-0.5 size-3 shrink-0" />
            {t("aside.note")}
          </p>
        </div>
      </aside>

      <div className="min-w-0 space-y-4 xl:col-start-1 xl:row-start-2">

        <DevicePalette
          devices={devices}
          activeKind={activeKind}
          selectedRoom={selectedRoom}
          onSelectKind={setActiveKind}
          onAdd={addDevice}
          onTest={(device) => void testDevice(device)}
        />

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {rooms.map((room) => {
            const roomDevices = devices.filter(
              (device) => device.roomId === room.id,
            );
            const isSelected = selectedRoom === room.id;
            return (
              <button
                key={room.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  activeKind
                    ? handleRoomClick(room.id)
                    : setSelectedRoom(room.id)
                }
                className={cn(
                  "rounded-2xl border px-3 py-2.5 text-start transition-all",
                  isSelected
                    ? "border-brand-500 bg-brand-50 shadow-soft"
                    : "border-border/70 bg-white/65 hover:border-brand-200 hover:bg-white",
                )}
              >
                <span className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-semibold text-brand-deep">
                    {room.label}
                  </span>
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full transition-colors",
                      lights[room.id] ? "bg-amber-400" : "bg-brand-200",
                    )}
                  />
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <Lightbulb className="size-3" />
                  {t("scene.deviceCount", { count: roomDevices.length })}
                </span>
              </button>
            );
          })}
        </div>

        {selectedRoom && (
          <div className="rounded-2xl border border-border/70 bg-white/70 p-4 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-brand-deep">
                  {selectedRoomLabel}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {lights[selectedRoom]
                    ? t("roomPanel.lightOn")
                    : t("roomPanel.lightOff")}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={lights[selectedRoom] ? "default" : "secondary"}
                onClick={() => toggleLight(selectedRoom)}
                className="h-9"
              >
                <Lightbulb className="size-4" />
                {lights[selectedRoom]
                  ? t("roomPanel.turnOff")
                  : t("roomPanel.turnOn")}
              </Button>
            </div>

            <div className="mt-3 space-y-1.5">
              {selectedRoomDevices.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {t("roomPanel.noDevices")}
                </p>
              ) : (
                selectedRoomDevices.map((device) => {
                  const Icon = DEVICE_ICONS[device.kind];
                  return (
                    <div
                      key={device.id}
                      className="flex items-center gap-2 rounded-xl border border-border/60 bg-white/70 px-2.5 py-2"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                        <Icon className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold text-brand-deep">
                          {deviceLabels[device.kind]}
                        </span>
                        <span className="block text-[10px] text-muted-foreground">
                          {deviceStatusText(device)}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void testDevice(device)}
                        disabled={testing && testingDeviceId !== device.id}
                        title={t("roomPanel.test")}
                        aria-label={t("roomPanel.test")}
                        className="grid size-7 place-items-center rounded-lg border border-brand-200 bg-white text-brand-700 transition-colors hover:border-brand-400 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Play className="size-3.5 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDevice(device.id)}
                        title={t("roomPanel.remove", {
                          device: deviceLabels[device.kind],
                        })}
                        aria-label={t("roomPanel.remove", {
                          device: deviceLabels[device.kind],
                        })}
                        className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white hover:text-destructive"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
