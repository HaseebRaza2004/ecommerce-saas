"use client";

import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

export function StorefrontPoliciesTab({ value, onPatch }) {
  const addFaq = () =>
    onPatch({ faqs: [...value.faqs, { question: "", answer: "" }] });
  const updateFaq = (idx, key, val) => {
    const next = value.faqs.map((item, i) =>
      i === idx ? { ...item, [key]: val } : item,
    );
    onPatch({ faqs: next });
  };
  const removeFaq = (idx) =>
    onPatch({ faqs: value.faqs.filter((_, i) => i !== idx) });

  return (
    <div className="space-y-4">
      <Card className="space-y-3.5">
        <h2 className="text-start text-sm font-semibold text-ink">
          Legal Compliance Pages
        </h2>
        <Textarea
          label="Privacy Policy"
          rows={3}
          value={value.privacyPolicy}
          onChange={(e) => onPatch({ privacyPolicy: e.target.value })}
          placeholder="Describe how customer data is protected..."
        />
        <Textarea
          label="Terms of Service"
          rows={3}
          value={value.termsOfService}
          onChange={(e) => onPatch({ termsOfService: e.target.value })}
          placeholder="Outline store ordering terms..."
        />
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Textarea
            label="Refund Policy"
            rows={3}
            value={value.refundPolicy}
            onChange={(e) => onPatch({ refundPolicy: e.target.value })}
            placeholder="Return window & refund rules..."
          />
          <Textarea
            label="Shipping Policy"
            rows={3}
            value={value.shippingPolicy}
            onChange={(e) => onPatch({ shippingPolicy: e.target.value })}
            placeholder="Dispatch & delivery timelines..."
          />
        </div>
      </Card>

      <Card className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">Store FAQs</h2>
          <Button
            variant="soft"
            size="xs"
            onClick={addFaq}
            className="rounded-full"
          >
            <Plus className="size-3.5" /> Add FAQ
          </Button>
        </div>
        {value.faqs.length === 0 ? (
          <p className="text-start text-xs text-muted">
            No FAQs added yet. Click &quot;Add FAQ&quot; to create your first
            question.
          </p>
        ) : (
          <div className="space-y-3">
            {value.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-line bg-surface-subtle/35 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-muted">
                    Question #{idx + 1}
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
                  placeholder="e.g., How long does delivery take?"
                  value={faq.question}
                  onChange={(e) => updateFaq(idx, "question", e.target.value)}
                />
                <Textarea
                  rows={2}
                  placeholder="Write a clear answer..."
                  value={faq.answer}
                  onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-3.5">
        <h2 className="text-start text-sm font-semibold text-ink">
          Support Contact & Social Links
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Support Email"
            forceLtr
            value={value.email}
            onChange={(e) => onPatch({ email: e.target.value })}
            placeholder="support@store.pk"
          />
          <Input
            label="Phone"
            forceLtr
            value={value.phone}
            onChange={(e) => onPatch({ phone: e.target.value })}
            placeholder="+923001234567"
          />
          <Input
            label="WhatsApp"
            forceLtr
            value={value.whatsapp}
            onChange={(e) => onPatch({ whatsapp: e.target.value })}
            placeholder="+923001234567"
          />
          <Input
            label="Working Hours"
            value={value.workingHours}
            onChange={(e) => onPatch({ workingHours: e.target.value })}
            placeholder="Mon–Sat: 9AM – 9PM"
          />
        </div>
        <Input
          label="Store Address"
          value={value.address}
          onChange={(e) => onPatch({ address: e.target.value })}
          placeholder="Karachi, Pakistan"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Instagram URL"
            forceLtr
            value={value.instagram}
            onChange={(e) => onPatch({ instagram: e.target.value })}
            placeholder="https://instagram.com/..."
          />
          <Input
            label="Facebook URL"
            forceLtr
            value={value.facebook}
            onChange={(e) => onPatch({ facebook: e.target.value })}
            placeholder="https://facebook.com/..."
          />
        </div>
      </Card>
    </div>
  );
};