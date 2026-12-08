"use client";

import { Plus, Trash2 } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

export function StorefrontPoliciesTab({ value, onPatch }) {
  const { t } = useLocale();
  const addFaq = () =>
    onPatch({ faqs: [...value.faqs, { question: "", answer: "" }] });
  const updateFaq = (idx, key, val) =>
    onPatch({
      faqs: value.faqs.map((item, i) =>
        i === idx ? { ...item, [key]: val } : item,
      ),
    });
  const removeFaq = (idx) =>
    onPatch({ faqs: value.faqs.filter((_, i) => i !== idx) });

  return (
    <div className="space-y-4">
      <Card className="space-y-3.5 text-start">
        <h2 className="text-sm font-semibold text-ink">{t("sfLegalCard")}</h2>
        <Textarea
          label={t("sfPrivacy")}
          rows={3}
          value={value.privacyPolicy}
          onChange={(e) => onPatch({ privacyPolicy: e.target.value })}
        />
        <Textarea
          label={t("sfTerms")}
          rows={3}
          value={value.termsOfService}
          onChange={(e) => onPatch({ termsOfService: e.target.value })}
        />
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Textarea
            label={t("sfRefund")}
            rows={3}
            value={value.refundPolicy}
            onChange={(e) => onPatch({ refundPolicy: e.target.value })}
          />
          <Textarea
            label={t("sfShipping")}
            rows={3}
            value={value.shippingPolicy}
            onChange={(e) => onPatch({ shippingPolicy: e.target.value })}
          />
        </div>
      </Card>

      <Card className="space-y-3.5 text-start">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">{t("sfFaqsCard")}</h2>
          <Button
            variant="soft"
            size="xs"
            onClick={addFaq}
            className="rounded-full"
          >
            <Plus className="size-3.5" /> {t("sfAddFaq")}
          </Button>
        </div>
        {value.faqs.length === 0 ? (
          <p className="text-xs text-muted">{t("sfNoFaqs")}</p>
        ) : (
          <div className="space-y-3">
            {value.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-line bg-surface-subtle/35 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-muted">
                    {t("sfQuestionNum")}
                    {idx + 1}
                  </span>
                  <Button
                    variant="plain"
                    size="iconSm"
                    onClick={() => removeFaq(idx)}
                    aria-label="Remove FAQ"
                    className="hover:text-danger"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
                <Input
                  value={faq.question}
                  onChange={(e) => updateFaq(idx, "question", e.target.value)}
                />
                <Textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-3.5 text-start">
        <h2 className="text-sm font-semibold text-ink">{t("sfContactCard")}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label={t("sfSupportEmail")}
            forceLtr
            value={value.email}
            onChange={(e) => onPatch({ email: e.target.value })}
          />
          <Input
            label={t("sfPhone")}
            forceLtr
            value={value.phone}
            onChange={(e) => onPatch({ phone: e.target.value })}
          />
          <Input
            label={t("whatsapp")}
            forceLtr
            value={value.whatsapp}
            onChange={(e) => onPatch({ whatsapp: e.target.value })}
          />
          <Input
            label={t("sfWorkingHours")}
            value={value.workingHours}
            onChange={(e) => onPatch({ workingHours: e.target.value })}
          />
        </div>
        <Input
          label={t("sfAddress")}
          value={value.address}
          onChange={(e) => onPatch({ address: e.target.value })}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Instagram URL"
            forceLtr
            value={value.instagram}
            onChange={(e) => onPatch({ instagram: e.target.value })}
          />
          <Input
            label="Facebook URL"
            forceLtr
            value={value.facebook}
            onChange={(e) => onPatch({ facebook: e.target.value })}
          />
        </div>
      </Card>
    </div>
  );
};