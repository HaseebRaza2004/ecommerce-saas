"use client";

import { authService } from "@/services/auth.service";
import { useAuthProviders } from "@/hooks/useAuthProviders";
import { useLocale } from "@/context/LocaleContext";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export function OmniSocialButtons({ onSelectWhatsapp }) {
  const { t } = useLocale();
  const { enabledMap, loading } = useAuthProviders();

  const items = [
    enabledMap.google && {
      id: "google",
      badge: <span className="font-bold text-brand">G</span>,
      label: t("google"),
      onClick: () =>
        window.location.assign(authService.getOAuthStartUrl("google")),
    },
    enabledMap.apple && {
      id: "apple",
      badge: <span className="font-bold"></span>,
      label: t("apple"),
      onClick: () =>
        window.location.assign(authService.getOAuthStartUrl("apple")),
    },
    enabledMap.whatsapp_otp && {
      id: "whatsapp",
      badge: <span className="font-bold text-success">WA</span>,
      label: t("whatsapp"),
      onClick: onSelectWhatsapp,
    },
  ].filter(Boolean);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-2 pt-2">
        <Skeleton className="h-10 rounded-xl" />
        <Skeleton className="h-10 rounded-xl" />
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <span className="flex-1 border-t border-line" />
        <span className="px-3 text-[11px] font-medium tracking-wider uppercase text-muted">
          {t("orContinueWith")}
        </span>
        <span className="flex-1 border-t border-line" />
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <Button
            key={item.id}
            variant="secondary"
            size="md"
            onClick={item.onClick}
            className="min-w-28 flex-1 px-3 text-xs"
          >
            {item.badge}
            <span className="truncate">{item.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
};