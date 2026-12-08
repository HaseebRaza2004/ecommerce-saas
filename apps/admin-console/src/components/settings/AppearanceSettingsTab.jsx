"use client";

import { Check, Globe, Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function AppearanceSettingsTab() {
  const { theme, mode, themes, setTheme, toggleMode } = useTheme();
  const { locale, locales, setLocale, t } = useLocale();

  return (
    <div className="space-y-5 text-start">
      <Card className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">
            {t("appearanceThemeTitle")}
          </h2>
          <p className="mt-0.5 text-xs text-muted">{t("appearanceThemeSub")}</p>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {themes.map((item) => {
            const active = item.id === theme;
            return (
              <Button
                key={item.id}
                variant={active ? "menuItemActive" : "secondary"}
                size="auto"
                align="start"
                onClick={() => setTheme(item.id)}
                className={`flex-col items-start gap-3 rounded-2xl p-4 ${active ? "border-brand ring-1 ring-brand/30" : ""}`}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {item.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="size-5 rounded-full border border-black/10 shadow-2xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active && <Check className="size-4 text-brand" />}
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-ink">{item.name}</p>
                  <p className="text-[11px] font-normal text-muted">
                    {item.vibe}
                  </p>
                </div>
              </Button>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="space-y-3.5">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {t("appearanceModeTitle")}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {t("appearanceModeSub")}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: "light", label: t("lightMode"), Icon: Sun },
              { id: "dark", label: t("darkMode"), Icon: Moon },
            ].map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <Button
                  key={id}
                  variant={active ? "menuItemActive" : "secondary"}
                  size="auto"
                  onClick={() => {
                    if (!active) toggleMode();
                  }}
                  className={`gap-2 rounded-xl py-3 text-xs ${active ? "border-brand text-brand font-semibold" : ""}`}
                >
                  <Icon className="size-4" />
                  <span>{label}</span>
                </Button>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-3.5">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {t("appearanceLangTitle")}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {t("appearanceLangSub")}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {locales.map((item) => {
              const active = item.code === locale;
              return (
                <Button
                  key={item.code}
                  variant={active ? "menuItemActive" : "secondary"}
                  size="auto"
                  onClick={() => setLocale(item.code)}
                  className={`flex-col gap-0.5 rounded-xl py-2.5 text-xs ${active ? "border-brand text-brand font-semibold" : ""}`}
                >
                  <Globe className="size-3.5 opacity-70" />
                  <span>{item.native}</span>
                </Button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};