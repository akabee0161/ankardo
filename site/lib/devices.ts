export type DeviceKey = "pc" | "mobile-landscape" | "mobile-portrait";

export type DeviceInfo = {
  label: string;
  icon: string;
};

export const DEVICES: Record<DeviceKey, DeviceInfo> = {
  pc: { label: "PC", icon: "💻" },
  "mobile-landscape": { label: "スマホ・タブレット（横向き）", icon: "📱" },
  "mobile-portrait": { label: "スマホ・タブレット（縦向き）", icon: "📱" },
};

/** 画像を縦長(9:16)で見せるゲームか。横向きでも遊べるゲームの画像は横長(16:9)で撮る */
export function hasPortraitImages({
  devices,
  images,
}: {
  devices: DeviceKey[];
  images?: string[];
}): boolean {
  return (
    images !== undefined &&
    images.length > 0 &&
    devices.includes("mobile-portrait") &&
    !devices.includes("mobile-landscape")
  );
}
