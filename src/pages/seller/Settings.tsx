import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Banknote,
  CheckCircle2,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Store,
  Trash2,
  Truck,
} from "lucide-react";

export interface TelegramNotificationConfig {
  enabled: boolean;
  botToken: string;
  chatId: string;
}

export interface CustomDeliveryOption {
  id: string;
  zoneName: string;
  charge: number;
  selfDelivery: boolean;
  note?: string;
}

export interface SellerStoreSettings {
  shopName: string;
  ownerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  deliveryOptions: CustomDeliveryOption[];
  paymentMethod: "Cash on Delivery";
  telegram: TelegramNotificationConfig;
}

const DEFAULT_SETTINGS: SellerStoreSettings = {
  shopName: "ShopPulse Official",
  ownerName: "Saiful Islam",
  phone: "01711-000000",
  email: "seller@shoppulse.local",
  city: "Dhaka",
  address: "Banani, Dhaka 1213",
  deliveryOptions: [],
  paymentMethod: "Cash on Delivery",
  telegram: {
    enabled: true,
    botToken: "",
    chatId: "",
  },
};

const STORAGE_KEY = "seller_store_settings";

const loadSavedSettings = (): SellerStoreSettings => {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SellerStoreSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      deliveryOptions: Array.isArray(parsed.deliveryOptions)
        ? parsed.deliveryOptions
        : [],
      paymentMethod: "Cash on Delivery",
      telegram: {
        ...DEFAULT_SETTINGS.telegram,
        ...(parsed.telegram ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const Settings: React.FC = () => {
  const [formData, setFormData] =
    useState<SellerStoreSettings>(loadSavedSettings);
  const [showBotToken, setShowBotToken] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastSavedPayload, setLastSavedPayload] =
    useState<SellerStoreSettings | null>(null);

  // New delivery option state
  const [newZoneName, setNewZoneName] = useState<string>("");
  const [newZoneCharge, setNewZoneCharge] = useState<string>("0");
  const [newSelfDelivery, setNewSelfDelivery] = useState<boolean>(false);
  const [newZoneNote, setNewZoneNote] = useState<string>("");

  const maskedTokenPreview = useMemo(() => {
    const token = formData.telegram.botToken.trim();
    if (!token) return "Not configured";
    if (token.length <= 10) return "••••••••••";
    return `${token.slice(0, 6)}...${token.slice(-4)}`;
  }, [formData.telegram.botToken]);

  const updateTelegramField = <K extends keyof TelegramNotificationConfig>(
    key: K,
    value: TelegramNotificationConfig[K],
  ) => {
    setFormData((prev) => ({
      ...prev,
      telegram: {
        ...prev.telegram,
        [key]: value,
      },
    }));
  };

  const handleAddDeliveryOption = () => {
    setErrorMessage(null);
    const zone = newZoneName.trim();
    const numericCharge = Number(newZoneCharge);

    if (!zone) {
      setErrorMessage("Please enter a delivery option or area name.");
      return;
    }
    if (!Number.isFinite(numericCharge) || numericCharge < 0) {
      setErrorMessage("Delivery charge must be 0 or a positive number.");
      return;
    }

    const created: CustomDeliveryOption = {
      id: `del-${Date.now()}`,
      zoneName: zone,
      charge: numericCharge,
      selfDelivery: newSelfDelivery,
      ...(newZoneNote.trim() ? { note: newZoneNote.trim() } : {}),
    };

    setFormData((prev) => ({
      ...prev,
      deliveryOptions: [...prev.deliveryOptions, created],
    }));

    setNewZoneName("");
    setNewZoneCharge("0");
    setNewSelfDelivery(false);
    setNewZoneNote("");
  };

  const handleRemoveDeliveryOption = (optionId: string) => {
    setFormData((prev) => ({
      ...prev,
      deliveryOptions: prev.deliveryOptions.filter((opt) => opt.id !== optionId),
    }));
  };

  const handleToggleSelfDelivery = (optionId: string) => {
    setFormData((prev) => ({
      ...prev,
      deliveryOptions: prev.deliveryOptions.map((opt) =>
        opt.id === optionId ? { ...opt, selfDelivery: !opt.selfDelivery } : opt,
      ),
    }));
  };

  const validateSettings = (): boolean => {
    if (!formData.shopName.trim()) {
      setErrorMessage("Please enter a shop name.");
      return false;
    }
    if (!formData.ownerName.trim()) {
      setErrorMessage("Please enter the seller / owner name.");
      return false;
    }
    if (formData.telegram.enabled) {
      if (!formData.telegram.botToken.trim()) {
        setErrorMessage(
          "Please enter your Telegram Bot Token (or disable Telegram alerts).",
        );
        return false;
      }
      if (!formData.telegram.chatId.trim()) {
        setErrorMessage(
          "Please enter your Telegram Chat ID / Group ID (or disable Telegram alerts).",
        );
        return false;
      }
    }
    return true;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!validateSettings()) return;

    const normalized: SellerStoreSettings = {
      ...formData,
      shopName: formData.shopName.trim(),
      ownerName: formData.ownerName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      city: formData.city.trim(),
      address: formData.address.trim(),
      paymentMethod: "Cash on Delivery",
      telegram: {
        ...formData.telegram,
        botToken: formData.telegram.botToken.trim(),
        chatId: formData.telegram.chatId.trim(),
      },
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors
    }

    setFormData(normalized);
    setLastSavedPayload(normalized);
    setStatusMessage(
      "Store settings, delivery options, and Telegram credentials saved.",
    );
  };

  const handleReset = () => {
    setFormData(DEFAULT_SETTINGS);
    setLastSavedPayload(null);
    setErrorMessage(null);
    setStatusMessage("Reset settings to default values.");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleTestTelegramPayload = () => {
    setErrorMessage(null);
    setStatusMessage(null);

    if (!formData.telegram.botToken.trim() || !formData.telegram.chatId.trim()) {
      setErrorMessage(
        "Enter both Telegram Bot Token and Chat ID first to verify backend config.",
      );
      return;
    }

    setStatusMessage(
      `Ready for backend dispatch to Telegram Chat ID "${formData.telegram.chatId.trim()}" when a COD order is placed.`,
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-borderLight bg-surfaceCard p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-accentSoft px-2.5 py-1 text-[11px] font-bold text-cardAccent">
            Store &amp; Integrations
          </span>
          <h2 className="mt-2 font-heading text-xl font-bold text-primary sm:text-2xl">
            Store Settings
          </h2>
          <p className="mt-1 text-xs text-textMuted sm:text-sm">
            Configure shop info, custom delivery options, COD, and Telegram bot
            token &amp; chat ID for backend order alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/seller"
            className="inline-flex items-center justify-center rounded-xl border border-borderLight bg-surface px-4 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
          >
            ← Back to Dashboard
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-borderLight bg-surface px-4 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-cardAccent/40 bg-accentSoft px-4 py-3 text-xs font-semibold text-cardAccent sm:text-sm"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-xs font-semibold text-primary sm:text-sm">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-cardAccent"
            aria-hidden="true"
          />
          <span>{statusMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left Column: Shop Profile, Delivery Options & COD */}
        <div className="space-y-6 lg:col-span-7">
          {/* Shop Profile */}
          <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="flex items-center gap-2 bg-cardHeader px-5 py-3.5 text-white">
              <Store className="h-4 w-4 text-cardAccent" aria-hidden="true" />
              <h3 className="font-heading text-sm font-bold sm:text-base">
                Shop Profile
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="shop-name"
                  className="block text-xs font-bold text-primary"
                >
                  Shop Name *
                </label>
                <input
                  id="shop-name"
                  type="text"
                  value={formData.shopName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, shopName: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-name"
                  className="block text-xs font-bold text-primary"
                >
                  Seller / Owner Name *
                </label>
                <input
                  id="owner-name"
                  type="text"
                  value={formData.ownerName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      ownerName: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-phone"
                  className="block text-xs font-bold text-primary"
                >
                  Support Phone
                </label>
                <input
                  id="seller-phone"
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-email"
                  className="block text-xs font-bold text-primary"
                >
                  Notification Email
                </label>
                <input
                  id="seller-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-city"
                  className="block text-xs font-bold text-primary"
                >
                  City / Hub
                </label>
                <input
                  id="seller-city"
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-address"
                  className="block text-xs font-bold text-primary"
                >
                  Pickup Address
                </label>
                <input
                  id="seller-address"
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Delivery Options & COD Payment */}
          <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-cardAccent" aria-hidden="true" />
                <h3 className="font-heading text-sm font-bold sm:text-base">
                  Delivery &amp; Payment Method
                </h3>
              </div>
              <span className="rounded bg-cardAccent px-2 py-0.5 text-[11px] font-bold text-white">
                {formData.deliveryOptions.length} Added
              </span>
            </div>

            <div className="space-y-5 p-5">
              {/* Add Delivery Option / Area */}
              <div className="space-y-3 rounded-xl border border-borderLight bg-surface p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                  <MapPin
                    className="h-3.5 w-3.5 text-cardAccent"
                    aria-hidden="true"
                  />
                  <span>
                    Add Delivery Option / Area (নিজের এলাকায় নিজে পৌঁছে দেওয়া বা
                    যেকোনো জোন)
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <label
                      htmlFor="custom-zone-name"
                      className="block text-[11px] font-bold text-textMuted"
                    >
                      Delivery Area / Option Name
                    </label>
                    <input
                      id="custom-zone-name"
                      type="text"
                      value={newZoneName}
                      onChange={(e) => setNewZoneName(e.target.value)}
                      placeholder="e.g. নিজের এলাকা (হাতে পৌঁছে দেওয়া হবে) বা ঢাকা সিটি"
                      className="mt-1 w-full rounded-xl border border-borderLight bg-surfaceCard px-3 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <label
                      htmlFor="custom-zone-charge"
                      className="block text-[11px] font-bold text-textMuted"
                    >
                      Delivery Charge (৳)
                    </label>
                    <input
                      id="custom-zone-charge"
                      type="number"
                      min={0}
                      value={newZoneCharge}
                      onChange={(e) => setNewZoneCharge(e.target.value)}
                      placeholder="0"
                      className="mt-1 w-full rounded-xl border border-borderLight bg-surfaceCard px-3 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div className="sm:col-span-8">
                    <label
                      htmlFor="custom-zone-note"
                      className="block text-[11px] font-bold text-textMuted"
                    >
                      Note (optional)
                    </label>
                    <input
                      id="custom-zone-note"
                      type="text"
                      value={newZoneNote}
                      onChange={(e) => setNewZoneNote(e.target.value)}
                      placeholder="e.g. সেলার নিজে হাতে পৌঁছে দেবেন"
                      className="mt-1 w-full rounded-xl border border-borderLight bg-surfaceCard px-3 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div className="flex items-end sm:col-span-4">
                    <button
                      type="button"
                      onClick={handleAddDeliveryOption}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primaryHover sm:text-sm"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Delivery</span>
                    </button>
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-primary">
                  <input
                    type="checkbox"
                    checked={newSelfDelivery}
                    onChange={(e) => setNewSelfDelivery(e.target.checked)}
                    className="h-4 w-4 rounded accent-cardAccent"
                  />
                  <span>
                    Seller will deliver personally in this area (সেলার নিজে
                    পৌঁছে দেবেন)
                  </span>
                </label>

                {/* Added Delivery Options List */}
                {formData.deliveryOptions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-borderLight bg-surfaceCard p-4 text-center text-xs text-textMuted">
                    No delivery options added yet. Add an area above so it
                    appears here.
                  </div>
                ) : (
                  <div className="divide-y divide-borderLight rounded-xl border border-borderLight bg-surfaceCard">
                    {formData.deliveryOptions.map((opt) => (
                      <div
                        key={opt.id}
                        className="flex flex-col justify-between gap-2 p-3 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs font-bold text-primary sm:text-sm">
                              {opt.zoneName}
                            </p>
                            <span className="rounded-md bg-accentSoft px-2 py-0.5 text-[11px] font-extrabold text-cardAccent">
                              {opt.charge === 0
                                ? "Free / ৳0"
                                : `৳${opt.charge.toLocaleString()}`}
                            </span>
                            {opt.selfDelivery && (
                              <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                Self Delivery
                              </span>
                            )}
                          </div>
                          {opt.note && (
                            <p className="mt-0.5 text-[11px] text-textMuted">
                              {opt.note}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => handleToggleSelfDelivery(opt.id)}
                            className="rounded-lg border border-borderLight bg-surface px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:bg-accentSoft hover:text-cardAccent"
                          >
                            {opt.selfDelivery ? "Self: Yes" : "Self: No"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveDeliveryOption(opt.id)}
                            aria-label={`Remove ${opt.zoneName}`}
                            className="rounded-lg border border-borderLight bg-surface p-1.5 text-cardAccent transition hover:bg-accentSoft"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* COD Only Payment Method */}
              <div>
                <span className="block text-xs font-bold text-primary">
                  Payment Method
                </span>
                <div className="mt-1.5 flex items-center justify-between rounded-xl border border-borderLight bg-surface px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Banknote
                      className="h-4 w-4 text-cardAccent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-bold text-primary sm:text-sm">
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-[11px] text-textMuted">
                        Only COD is enabled for customer checkout
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-accentSoft px-2.5 py-1 text-[11px] font-bold text-cardAccent">
                    COD Only
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Telegram Bot Token & Chat ID for Backend Order Alerts */}
        <div className="space-y-6 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-cardAccent" aria-hidden="true" />
                <h3 className="font-heading text-sm font-bold sm:text-base">
                  Telegram Order Bot
                </h3>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={formData.telegram.enabled}
                  onChange={(e) =>
                    updateTelegramField("enabled", e.target.checked)
                  }
                  className="h-4 w-4 rounded accent-cardAccent"
                />
                <span>Active</span>
              </label>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-xs leading-relaxed text-textMuted">
                Save your Telegram Bot Token and Chat ID so your backend can
                send an order notification message automatically whenever an
                order is placed.
              </p>

              {/* Telegram Bot Token */}
              <div>
                <label
                  htmlFor="telegram-bot-token"
                  className="block text-xs font-bold text-primary"
                >
                  Telegram Bot Token *
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="telegram-bot-token"
                    type={showBotToken ? "text" : "password"}
                    value={formData.telegram.botToken}
                    onChange={(e) =>
                      updateTelegramField("botToken", e.target.value)
                    }
                    placeholder="1234567890:AAFxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    autoComplete="off"
                    className="w-full rounded-xl border border-borderLight bg-surface py-2 pl-3.5 pr-10 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowBotToken((prev) => !prev)}
                    aria-label={
                      showBotToken ? "Hide bot token" : "Show bot token"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-textMuted transition hover:bg-accentSoft hover:text-cardAccent"
                  >
                    {showBotToken ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-textMuted">
                  From <span className="font-semibold">@BotFather</span> •
                  Preview: <span className="font-mono">{maskedTokenPreview}</span>
                </p>
              </div>

              {/* Telegram Chat ID */}
              <div>
                <label
                  htmlFor="telegram-chat-id"
                  className="block text-xs font-bold text-primary"
                >
                  Telegram Chat ID / Group ID *
                </label>
                <input
                  id="telegram-chat-id"
                  type="text"
                  value={formData.telegram.chatId}
                  onChange={(e) =>
                    updateTelegramField("chatId", e.target.value)
                  }
                  placeholder="-1001234567890 or 987654321"
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-borderLight bg-accentSoft/40 px-3.5 py-2.5 text-[11px] text-primary">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-cardAccent"
                  aria-hidden="true"
                />
                <span>
                  Backend can use this <span className="font-mono">botToken</span>{" "}
                  and <span className="font-mono">chatId</span> to send order
                  messages via Telegram&apos;s{" "}
                  <span className="font-mono">sendMessage</span> endpoint on new
                  orders.
                </span>
              </div>

              <button
                type="button"
                onClick={handleTestTelegramPayload}
                className="w-full rounded-xl border border-borderLight bg-surface px-4 py-2 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent"
              >
                Verify Telegram Config
              </button>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-semibold text-white transition hover:bg-primaryHover sm:w-auto sm:text-sm"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Settings</span>
            </button>
          </div>

          {lastSavedPayload && (
            <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
              <div className="bg-cardHeader px-4 py-2.5 text-xs font-bold text-white">
                Saved Config Summary
              </div>
              <pre className="overflow-x-auto bg-surface p-3.5 text-[11px] leading-relaxed text-primary">
                {JSON.stringify(
                  {
                    shopName: lastSavedPayload.shopName,
                    paymentMethod: lastSavedPayload.paymentMethod,
                    deliveryOptions: lastSavedPayload.deliveryOptions,
                    telegram: {
                      enabled: lastSavedPayload.telegram.enabled,
                      botToken: maskedTokenPreview,
                      chatId: lastSavedPayload.telegram.chatId,
                    },
                  },
                  null,
                  2,
                )}
              </pre>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default Settings;