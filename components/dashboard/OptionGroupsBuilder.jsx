"use client";

import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

function mkOption(index = 0) {
  return {
    id: null,
    name: "",
    value: "",
    price_delta: 0,
    available: true,
    sort_order: index,
  };
}

function mkGroup(index = 0) {
  return {
    id: null,
    name: "",
    kind: "option",
    preference_key: "",
    preference_input_type: "single",
    preference_max_length: 250,
    required: false,
    min_select: 0,
    max_select: 1,
    sort_order: index,
    options: [mkOption(0)],
  };
}

function Select({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none focus:border-zinc-300"
    >
      {children}
    </select>
  );
}

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={cn(
        "h-10 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none focus:border-zinc-300",
        className,
      )}
    />
  );
}

export default function OptionGroupsBuilder({ value, onChange }) {
  const { t } = useI18n();
  const groups = Array.isArray(value) ? value : [];

  function patchGroup(groupIndex, patch) {
    onChange(groups.map((group, idx) => (idx === groupIndex ? { ...group, ...patch } : group)));
  }

  function removeGroup(groupIndex) {
    onChange(groups.filter((_, idx) => idx !== groupIndex).map((group, idx) => ({ ...group, sort_order: idx })));
  }

  function addGroup() {
    onChange([...groups, mkGroup(groups.length)]);
  }

  function addSizePreset() {
    const preset = {
      ...mkGroup(groups.length),
      name: "Size",
      required: true,
      min_select: 1,
      max_select: 1,
      options: [
        { ...mkOption(0), name: "Small", value: "small", price_delta: 0 },
        { ...mkOption(1), name: "Large", value: "large", price_delta: 1.5 },
      ],
    };
    onChange([...groups, preset]);
  }

  function addAddonsPreset() {
    const preset = {
      ...mkGroup(groups.length),
      name: "Add-ons",
      required: false,
      min_select: 0,
      max_select: 3,
      options: [
        { ...mkOption(0), name: "Extra cheese", value: "extra_cheese", price_delta: 1 },
        { ...mkOption(1), name: "Mushrooms", value: "mushrooms", price_delta: 0.75 },
      ],
    };
    onChange([...groups, preset]);
  }

  function addOption(groupIndex) {
    onChange(
      groups.map((group, idx) => {
        if (idx !== groupIndex) return group;
        const options = Array.isArray(group.options) ? group.options : [];
        return { ...group, options: [...options, mkOption(options.length)] };
      }),
    );
  }

  function removeOption(groupIndex, optionIndex) {
    onChange(
      groups.map((group, idx) => {
        if (idx !== groupIndex) return group;
        const nextOptions = (group.options ?? [])
          .filter((_, idx2) => idx2 !== optionIndex)
          .map((option, idx2) => ({ ...option, sort_order: idx2 }));
        return { ...group, options: nextOptions };
      }),
    );
  }

  function patchOption(groupIndex, optionIndex, patch) {
    onChange(
      groups.map((group, idx) => {
        if (idx !== groupIndex) return group;
        return {
          ...group,
          options: (group.options ?? []).map((option, idx2) => (idx2 === optionIndex ? { ...option, ...patch } : option)),
        };
      }),
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200/70 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-zinc-900">{t("optionBuilder.title")}</div>
          <div className="text-xs text-zinc-500">{t("optionBuilder.subtitle")}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="ghost" onClick={addSizePreset}>
            {t("optionBuilder.quickSize")}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={addAddonsPreset}>
            {t("optionBuilder.quickAddons")}
          </Button>
          <Button type="button" size="sm" onClick={addGroup}>
            {t("optionBuilder.addGroup")}
          </Button>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-xl border border-zinc-200/70 px-3 py-2 text-xs text-zinc-500">
          {t("optionBuilder.empty")}
        </div>
      ) : null}

      {groups.map((group, groupIndex) => {
        const kind = group.kind ?? "option";
        const preferenceInput = group.preference_input_type ?? "single";
        const isPreference = kind === "preference";
        const isTextPreference = isPreference && preferenceInput === "text";
        return (
          <div key={`${group.id ?? "new"}-${groupIndex}`} className="space-y-3 rounded-xl border border-zinc-200/70 p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                value={group.name ?? ""}
                onChange={(e) => patchGroup(groupIndex, { name: e.target.value })}
                placeholder={t("optionBuilder.groupNamePlaceholder")}
              />
              <Select
                value={kind}
                onChange={(e) =>
                  patchGroup(groupIndex, {
                    kind: e.target.value,
                    preference_input_type: e.target.value === "preference" ? (group.preference_input_type ?? "single") : null,
                    preference_key: e.target.value === "preference" ? (group.preference_key ?? "") : null,
                  })
                }
              >
                <option value="option">{t("optionBuilder.groupKind.option")}</option>
                <option value="preference">{t("optionBuilder.groupKind.preference")}</option>
              </Select>
            </div>

            {isPreference ? (
              <div className="grid gap-2 sm:grid-cols-3">
                <Input
                  value={group.preference_key ?? ""}
                  onChange={(e) => patchGroup(groupIndex, { preference_key: e.target.value })}
                  placeholder={t("optionBuilder.prefKeyPlaceholder")}
                />
                <Select
                  value={preferenceInput}
                  onChange={(e) =>
                    patchGroup(groupIndex, {
                      preference_input_type: e.target.value,
                      min_select: e.target.value === "text" ? 0 : Number(group.min_select ?? 0),
                      max_select: e.target.value === "text" ? 1 : Number(group.max_select ?? 1),
                    })
                  }
                >
                  <option value="single">{t("optionBuilder.prefType.single")}</option>
                  <option value="multi">{t("optionBuilder.prefType.multi")}</option>
                  <option value="text">{t("optionBuilder.prefType.text")}</option>
                </Select>
                {preferenceInput === "text" ? (
                  <Input
                    type="number"
                    min={1}
                    max={2000}
                    value={Number(group.preference_max_length ?? 250)}
                    onChange={(e) => patchGroup(groupIndex, { preference_max_length: Number(e.target.value || 250) })}
                    placeholder={t("optionBuilder.maxCharsPlaceholder")}
                  />
                ) : (
                  <div />
                )}
              </div>
            ) : null}

            <div className="grid gap-2 sm:grid-cols-3">
              <label className="flex items-center gap-2 text-xs text-zinc-600">
                <input
                  type="checkbox"
                  checked={Boolean(group.required)}
                  onChange={(e) => patchGroup(groupIndex, { required: e.target.checked })}
                />
                {t("optionBuilder.required")}
              </label>
              <Input
                type="number"
                min={0}
                max={20}
                value={Number(group.min_select ?? 0)}
                onChange={(e) => patchGroup(groupIndex, { min_select: Number(e.target.value || 0) })}
                placeholder={t("optionBuilder.minSelectPlaceholder")}
              />
              <Input
                type="number"
                min={1}
                max={20}
                value={Number(group.max_select ?? 1)}
                onChange={(e) => patchGroup(groupIndex, { max_select: Number(e.target.value || 1) })}
                placeholder={t("optionBuilder.maxSelectPlaceholder")}
              />
            </div>

            {!isTextPreference ? (
              <div className="space-y-2">
                {(group.options ?? []).map((option, optionIndex) => (
                  <div key={`${option.id ?? "new"}-${optionIndex}`} className="grid gap-2 rounded-lg border border-zinc-200/70 p-2 sm:grid-cols-12">
                    <Input
                      className="sm:col-span-4"
                      value={option.name ?? ""}
                      onChange={(e) => patchOption(groupIndex, optionIndex, { name: e.target.value })}
                      placeholder={t("optionBuilder.optionNamePlaceholder")}
                    />
                    <Input
                      className="sm:col-span-3"
                      value={option.value ?? ""}
                      onChange={(e) => patchOption(groupIndex, optionIndex, { value: e.target.value })}
                      placeholder={t("optionBuilder.optionValuePlaceholder")}
                    />
                    <Input
                      className="sm:col-span-3"
                      type="number"
                      min={0}
                      step="0.01"
                      value={Number(option.price_delta ?? 0)}
                      onChange={(e) => patchOption(groupIndex, optionIndex, { price_delta: Number(e.target.value || 0) })}
                      placeholder={t("optionBuilder.priceDeltaPlaceholder")}
                      disabled={isPreference}
                    />
                    <div className="sm:col-span-2 flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1 text-xs text-zinc-600">
                        <input
                          type="checkbox"
                          checked={Boolean(option.available ?? true)}
                          onChange={(e) => patchOption(groupIndex, optionIndex, { available: e.target.checked })}
                        />
                        {t("optionBuilder.enabled")}
                      </label>
                      <Button type="button" size="sm" variant="ghost" onClick={() => removeOption(groupIndex, optionIndex)}>
                        {t("optionBuilder.remove")}
                      </Button>
                    </div>
                  </div>
                ))}
                <Button type="button" size="sm" variant="secondary" onClick={() => addOption(groupIndex)}>
                  {t("optionBuilder.addOption")}
                </Button>
              </div>
            ) : null}

            <div className="flex justify-end">
              <Button type="button" size="sm" variant="danger" onClick={() => removeGroup(groupIndex)}>
                {t("optionBuilder.removeGroup")}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
