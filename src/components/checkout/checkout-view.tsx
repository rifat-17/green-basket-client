"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  CheckoutSummary,
  getCheckoutItemSubtotal,
} from "@/components/checkout/checkout-summary";
import { ProductErrorState } from "@/components/shop/product-states";
import { buttonVariants } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { ApiError } from "@/lib/api-client";
import { validatePhoneNumber } from "@/lib/profile-validation";
import { cn } from "@/lib/utils";
import { createOrder } from "@/services/orders";
import { createCheckoutSession } from "@/services/payments";
import {
  getCustomerProfile,
  updateCustomerProfile,
} from "@/services/customer/profile";
import type { PaymentMethod } from "@/types/order";

const CHECKOUT_FORM_ID = "checkout-delivery-form";

interface DeliveryFormValues {
  customerName: string;
  contactNumber: string;
  deliveryAddress: string;
}

type DeliveryFieldErrors = Partial<Record<keyof DeliveryFormValues, string>>;

const INITIAL_VALUES: DeliveryFormValues = {
  customerName: "",
  contactNumber: "",
  deliveryAddress: "",
};

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function validateDeliveryForm(
  values: DeliveryFormValues
): DeliveryFieldErrors {
  const errors: DeliveryFieldErrors = {};

  if (!values.customerName.trim()) {
    errors.customerName = "Customer name is required.";
  }

  const phoneError = validatePhoneNumber(values.contactNumber, {
    required: true,
    label: "Contact number",
  });
  if (phoneError) {
    errors.contactNumber = phoneError;
  }

  if (!values.deliveryAddress.trim()) {
    errors.deliveryAddress = "Delivery address is required.";
  }

  return errors;
}

function inputClasses(hasError?: boolean) {
  return cn(
    "h-11 w-full rounded-xl border bg-cream/40 px-3.5 text-sm text-charcoal placeholder:text-muted-foreground/80 transition-colors focus:bg-card focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:opacity-60",
    hasError
      ? "border-destructive bg-destructive/[0.02] focus:border-destructive focus:ring-destructive/15"
      : "border-forest/15 focus:border-forest focus:ring-forest/15"
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      id={id}
      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-destructive"
    >
      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function CheckoutLoadingSkeleton() {
  return (
    <div
      aria-label="Loading checkout"
      aria-busy="true"
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start"
    >
      <div className="rounded-[2rem] border border-forest/10 bg-card p-6 shadow-[0_2px_4px_rgba(23,76,53,0.04),0_24px_60px_-36px_rgba(23,76,53,0.28)] sm:p-8">
        <div className="h-6 w-48 animate-pulse rounded-md bg-muted" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="mt-5 h-28 w-full animate-pulse rounded-xl bg-muted" />
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="h-24 w-full animate-pulse rounded-[1.5rem] bg-muted" />
          <div className="h-24 w-full animate-pulse rounded-[1.5rem] bg-muted" />
        </div>
      </div>

      <div className="rounded-[2rem] border border-forest/10 bg-card p-6 shadow-[0_2px_4px_rgba(23,76,53,0.04),0_24px_60px_-36px_rgba(23,76,53,0.28)]">
        <div className="h-6 w-40 animate-pulse rounded-md bg-muted" />
        <div className="mt-6 space-y-4">
          <div className="h-14 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-14 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-12 w-full animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}

function CheckoutEmptyState() {
  return (
    <div className="relative isolate overflow-hidden rounded-[2rem] border border-dashed border-forest/15 bg-gradient-to-br from-card via-card to-lime/10 px-6 py-16 text-center shadow-[0_1px_2px_rgba(23,76,53,0.04),0_18px_40px_-32px_rgba(23,76,53,0.25)] sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-0 -z-10 size-48 rounded-full bg-lime/20 blur-3xl"
      />
      <div className="relative flex flex-col items-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/5 shadow-xs">
          <ShoppingBag className="size-8" aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal">
          Your cart is empty
        </h2>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          Add fresh groceries to your basket before proceeding to checkout.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/shop"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 gap-2 rounded-full bg-forest px-7 font-semibold text-cream shadow-sm shadow-forest/20 hover:bg-forest/95"
            )}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Browse Shop
          </Link>
          <Link
            href="/dashboard/customer/cart"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-full border-forest/15 px-6 font-semibold text-forest hover:border-forest/30 hover:bg-lime/20"
            )}
          >
            View Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CheckoutView() {
  const { items, totalCount, isHydrated, isLoading, error, refreshCart } =
    useCart();
  const router = useRouter();

  const [values, setValues] = useState<DeliveryFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<DeliveryFieldErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("STRIPE");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    getCustomerProfile(controller.signal)
      .then((profile) => {
        if (!isActive) return;

        setValues({
          customerName: profile.name ?? "",
          contactNumber: profile.phone ?? "",
          deliveryAddress: profile.address ?? "",
        });
        setProfileError(null);
      })
      .catch((profileLoadError: unknown) => {
        if (!isActive) return;
        if (
          profileLoadError instanceof DOMException &&
          profileLoadError.name === "AbortError"
        ) {
          return;
        }

        setProfileError(
          profileLoadError instanceof Error
            ? profileLoadError.message
            : "Unable to load your saved profile. Please enter your delivery details."
        );
      })
      .finally(() => {
        if (isActive) {
          setIsProfileLoading(false);
        }
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, []);

  const totalPrice = useMemo(
    () =>
      roundCurrency(
        items.reduce((sum, item) => sum + getCheckoutItemSubtotal(item), 0)
      ),
    [items]
  );

  const hasUnavailableItems = useMemo(
    () => items.some((item) => item.isAvailable === false),
    [items]
  );

  const handleRetry = useCallback(() => {
    window.location.reload();
  }, []);

  const updateField = <K extends keyof DeliveryFormValues>(
    field: K,
    value: DeliveryFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setSubmitError(null);
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
  };

  const isPaymentMethodLocked = isSubmitting || Boolean(createdOrderId);

  const handlePaymentMethodChange = (nextMethod: PaymentMethod) => {
    if (isPaymentMethodLocked) return;

    setPaymentMethod(nextMethod);
    setSubmitError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting || items.length === 0 || hasUnavailableItems) {
      return;
    }

    const errors = validateDeliveryForm(values);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError(null);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    const customerName = values.customerName.trim();
    const contactNumber = values.contactNumber.trim();
    const deliveryAddress = values.deliveryAddress.trim();

    try {
      let orderId = createdOrderId;

      if (!orderId) {
        await updateCustomerProfile({
          name: customerName,
          phone: contactNumber,
          address: deliveryAddress,
        });

        const order = await createOrder({
          customerName,
          contactNumber,
          address: deliveryAddress,
          paymentMethod,
        });

        orderId = order._id;

        if (paymentMethod === "STRIPE") {
          setCreatedOrderId(orderId);
        }
      }

      if (paymentMethod === "CASH_ON_DELIVERY") {
        await refreshCart();
        toast.success(
          "Cash on Delivery order placed! Pay when your order arrives."
        );
        router.push("/dashboard/customer/orders");
        return;
      }

      const session = await createCheckoutSession(orderId);

      if (!session?.checkoutUrl) {
        throw new Error("Unable to start Stripe Checkout. Please try again.");
      }

      window.location.assign(session.checkoutUrl);
    } catch (err) {
      const message =
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Unable to process checkout. Please try again.";
      setSubmitError(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  if (!isHydrated || isLoading || isProfileLoading) {
    return <CheckoutLoadingSkeleton />;
  }

  if (error && items.length === 0) {
    return <ProductErrorState message={error} onRetry={handleRetry} />;
  }

  if (items.length === 0) {
    return <CheckoutEmptyState />;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      {profileError && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {profileError} You can still fill in and save your delivery details
            below.
          </p>
        </div>
      )}

      {hasUnavailableItems && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3.5 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              One or more items in your cart are currently unavailable or exceed
              available stock. Update your cart to continue.
            </p>
          </div>
          <Link
            href="/dashboard/customer/cart"
            className="shrink-0 font-semibold underline underline-offset-4 hover:text-destructive/80"
          >
            Update Cart
          </Link>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start">
        <form
          id={CHECKOUT_FORM_ID}
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[2rem] border border-forest/10 bg-card p-5 shadow-[0_2px_4px_rgba(23,76,53,0.04),0_24px_60px_-36px_rgba(23,76,53,0.32)] sm:p-8"
        >
          <div className="flex items-center gap-3 border-b border-forest/10 pb-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime/30 text-forest ring-1 ring-forest/10">
              <Truck className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-charcoal sm:text-xl">
                1. Delivery Information
              </h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Enter where and who we should deliver your groceries to.
              </p>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{submitError}</p>
            </div>
          )}

          {createdOrderId && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-forest/20 bg-lime/20 px-4 py-3 text-sm text-forest"
            >
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                Order <span className="font-semibold">#{createdOrderId}</span>{" "}
                has been created.{" "}
                {isSubmitting
                  ? "Redirecting you to Stripe Checkout..."
                  : "Click Place Order to continue to Stripe Checkout."}
              </p>
            </div>
          )}

          <div className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-customer-name"
                  className="mb-1.5 block text-sm font-semibold text-charcoal"
                >
                  Customer Name <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="checkout-customer-name"
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    required
                    disabled={isSubmitting}
                    value={values.customerName}
                    onChange={(e) => updateField("customerName", e.target.value)}
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(fieldErrors.customerName)}
                    aria-describedby={
                      fieldErrors.customerName
                        ? "checkout-customer-name-error"
                        : undefined
                    }
                    className={cn(
                      inputClasses(Boolean(fieldErrors.customerName)),
                      "pl-10"
                    )}
                  />
                </div>
                <FieldError
                  id="checkout-customer-name-error"
                  message={fieldErrors.customerName}
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-contact-number"
                  className="mb-1.5 block text-sm font-semibold text-charcoal"
                >
                  Contact Number <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="checkout-contact-number"
                    name="contactNumber"
                    type="tel"
                    autoComplete="tel"
                    required
                    disabled={isSubmitting}
                    value={values.contactNumber}
                    onChange={(e) =>
                      updateField("contactNumber", e.target.value)
                    }
                    placeholder="e.g. +1 (555) 123-4567"
                    aria-invalid={Boolean(fieldErrors.contactNumber)}
                    aria-describedby={
                      fieldErrors.contactNumber
                        ? "checkout-contact-number-error"
                        : undefined
                    }
                    className={cn(
                      inputClasses(Boolean(fieldErrors.contactNumber)),
                      "pl-10"
                    )}
                  />
                </div>
                <FieldError
                  id="checkout-contact-number-error"
                  message={fieldErrors.contactNumber}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-delivery-address"
                className="mb-1.5 block text-sm font-semibold text-charcoal"
              >
                Delivery Address <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <textarea
                  id="checkout-delivery-address"
                  name="deliveryAddress"
                  autoComplete="street-address"
                  rows={4}
                  required
                  disabled={isSubmitting}
                  value={values.deliveryAddress}
                  onChange={(e) =>
                    updateField("deliveryAddress", e.target.value)
                  }
                  placeholder="Street address, apartment/suite, city, and delivery notes"
                  aria-invalid={Boolean(fieldErrors.deliveryAddress)}
                  aria-describedby={
                    fieldErrors.deliveryAddress
                      ? "checkout-delivery-address-error"
                      : undefined
                  }
                  className={cn(
                    inputClasses(Boolean(fieldErrors.deliveryAddress)),
                    "h-auto min-h-28 py-3 pl-10 leading-relaxed"
                  )}
                />
              </div>
              <FieldError
                id="checkout-delivery-address-error"
                message={fieldErrors.deliveryAddress}
              />
            </div>
          </div>

          <fieldset
            disabled={isPaymentMethodLocked}
            className="mt-8 border-t border-forest/10 pt-6"
          >
            <legend className="text-base font-bold tracking-tight text-charcoal sm:text-lg">
              2. Payment Method
            </legend>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Choose how you would like to pay for your order.
            </p>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <label
                htmlFor="checkout-payment-stripe"
                className={cn(
                  "flex cursor-pointer items-start gap-3.5 rounded-[1.5rem] border p-4 transition-all duration-200",
                  paymentMethod === "STRIPE"
                    ? "border-forest bg-gradient-to-br from-lime/25 via-lime/10 to-card ring-2 ring-forest/15 shadow-[0_8px_24px_-16px_rgba(23,76,53,0.35)]"
                    : "border-forest/15 bg-cream/40 hover:border-forest/35 hover:bg-lime/10",
                  isPaymentMethodLocked && "cursor-not-allowed opacity-70"
                )}
              >
                <input
                  id="checkout-payment-stripe"
                  type="radio"
                  name="paymentMethod"
                  value="STRIPE"
                  checked={paymentMethod === "STRIPE"}
                  onChange={() => handlePaymentMethodChange("STRIPE")}
                  disabled={isPaymentMethodLocked}
                  className="mt-1 size-4 shrink-0 rounded-full accent-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-bold text-charcoal">
                      <span
                        className={cn(
                          "flex size-7 items-center justify-center rounded-lg",
                          paymentMethod === "STRIPE"
                            ? "bg-lime/45 text-forest"
                            : "bg-forest/8 text-forest"
                        )}
                      >
                        <CreditCard className="size-4" aria-hidden="true" />
                      </span>
                      Stripe Card
                    </span>
                    {paymentMethod === "STRIPE" && (
                      <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold tracking-wide text-cream uppercase">
                        Selected
                      </span>
                    )}
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground">
                    Pay securely online with Stripe Checkout.
                  </span>
                </span>
              </label>

              <label
                htmlFor="checkout-payment-cod"
                className={cn(
                  "flex cursor-pointer items-start gap-3.5 rounded-[1.5rem] border p-4 transition-all duration-200",
                  paymentMethod === "CASH_ON_DELIVERY"
                    ? "border-forest bg-gradient-to-br from-lime/25 via-lime/10 to-card ring-2 ring-forest/15 shadow-[0_8px_24px_-16px_rgba(23,76,53,0.35)]"
                    : "border-forest/15 bg-cream/40 hover:border-forest/35 hover:bg-lime/10",
                  isPaymentMethodLocked && "cursor-not-allowed opacity-70"
                )}
              >
                <input
                  id="checkout-payment-cod"
                  type="radio"
                  name="paymentMethod"
                  value="CASH_ON_DELIVERY"
                  checked={paymentMethod === "CASH_ON_DELIVERY"}
                  onChange={() => handlePaymentMethodChange("CASH_ON_DELIVERY")}
                  disabled={isPaymentMethodLocked}
                  className="mt-1 size-4 shrink-0 rounded-full accent-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-bold text-charcoal">
                      <span
                        className={cn(
                          "flex size-7 items-center justify-center rounded-lg",
                          paymentMethod === "CASH_ON_DELIVERY"
                            ? "bg-lime/45 text-forest"
                            : "bg-forest/8 text-forest"
                        )}
                      >
                        <Banknote className="size-4" aria-hidden="true" />
                      </span>
                      Cash on Delivery
                    </span>
                    {paymentMethod === "CASH_ON_DELIVERY" && (
                      <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold tracking-wide text-cream uppercase">
                        Selected
                      </span>
                    )}
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground">
                    Pay in cash when your groceries are delivered.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>
        </form>

        <CheckoutSummary
          items={items}
          totalCount={totalCount}
          totalPrice={totalPrice}
          hasUnavailableItems={hasUnavailableItems}
          formId={CHECKOUT_FORM_ID}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
