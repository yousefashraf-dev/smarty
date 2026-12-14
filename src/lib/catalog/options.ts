import type {
  LocalizedText,
  ProductOptionGroup,
  ProductOptionValue,
} from "@/types/models";

export type OptionSelections = Record<string, string>;

export interface SelectedOption {
  groupId: string;
  groupKey: string;
  groupLabel: LocalizedText;
  valueId: string;
  valueLabel: LocalizedText;
  priceDelta: number;
  skuSuffix: string;
  metadata: ProductOptionValue["metadata"];
}

const HIDDEN_FOR_SENSOR = new Set(["mounting", "gangs"]);

function deviceTypeOf(
  groups: ProductOptionGroup[],
  selections: OptionSelections,
): string | null {
  const group = groups.find((item) => item.key === "device-type");
  if (!group) return null;
  const value = group.values.find((item) => item.id === selections[group.key]);
  return value?.metadata?.deviceType ?? null;
}

export function isOptionGroupVisible(
  group: ProductOptionGroup,
  groups: ProductOptionGroup[],
  selections: OptionSelections,
): boolean {
  if (!HIDDEN_FOR_SENSOR.has(group.key)) return true;
  return deviceTypeOf(groups, selections) !== "sensor";
}

export function visibleOptionGroups(
  groups: ProductOptionGroup[],
  selections: OptionSelections,
): ProductOptionGroup[] {
  return groups.filter((group) =>
    isOptionGroupVisible(group, groups, selections),
  );
}

export function defaultOptionSelections(
  groups: ProductOptionGroup[],
): OptionSelections {
  const selections: OptionSelections = {};
  for (const group of groups) {
    const first = group.values.find((value) => value.active) ?? group.values[0];
    if (first) selections[group.key] = first.id;
  }
  return selections;
}

export function selectedOptions(
  groups: ProductOptionGroup[],
  selections: OptionSelections,
): SelectedOption[] {
  const visible = visibleOptionGroups(groups, selections);
  const result: SelectedOption[] = [];
  for (const group of visible) {
    const value = group.values.find((item) => item.id === selections[group.key]);
    if (!value) continue;
    result.push({
      groupId: group.id,
      groupKey: group.key,
      groupLabel: group.label,
      valueId: value.id,
      valueLabel: value.label,
      priceDelta: value.priceDelta,
      skuSuffix: value.skuSuffix,
      metadata: value.metadata ?? null,
    });
  }
  return result;
}

export function optionPriceDelta(options: SelectedOption[]): number {
  return options.reduce((total, option) => total + option.priceDelta, 0);
}

export function optionSkuSuffix(options: SelectedOption[]): string {
  return options
    .map((option) => option.skuSuffix.trim())
    .filter(Boolean)
    .join("-");
}

export function optionSignature(options: SelectedOption[]): string {
  return options
    .map((option) => `${option.groupKey}:${option.valueId}`)
    .join("|");
}

export function optionMetadata(options: SelectedOption[]): {
  deviceType: "switch" | "sensor" | null;
  protocol: "wifi" | "zigbee" | null;
  mounting: "flat" | "concealed" | null;
  gangs: number | null;
} {
  const result = {
    deviceType: null as "switch" | "sensor" | null,
    protocol: null as "wifi" | "zigbee" | null,
    mounting: null as "flat" | "concealed" | null,
    gangs: null as number | null,
  };
  for (const option of options) {
    if (option.metadata?.deviceType) result.deviceType = option.metadata.deviceType;
    if (option.metadata?.protocol) result.protocol = option.metadata.protocol;
    if (option.metadata?.mounting) result.mounting = option.metadata.mounting;
    if (option.metadata?.gangs) result.gangs = option.metadata.gangs;
  }
  return result;
}

export function optionSummary(
  options: SelectedOption[],
  locale: "ar" | "en",
): string {
  return options
    .map((option) => option.valueLabel[locale] || option.valueLabel.en)
    .filter(Boolean)
    .join(" · ");
}

export function buildOptionSku(
  baseSku: string,
  options: SelectedOption[],
): string {
  const suffix = optionSkuSuffix(options);
  return suffix ? `${baseSku}-${suffix}` : baseSku;
}
