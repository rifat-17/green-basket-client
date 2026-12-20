"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Upload,
  User,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  getCustomerProfile,
  updateCustomerProfile,
} from "@/services/customer/profile";
import { uploadCustomerProfileImage } from "@/services/customer/image-upload";
import type {
  CustomerProfile,
  UpdateCustomerProfilePayload,
} from "@/types/customer/profile";

const MAX_NAME_LENGTH = 100;
const MAX_PHONE_LENGTH = 30;
const MAX_ADDRESS_LENGTH = 300;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

interface ProfileFormValues {
  name: string;
  phone: string;
  address: string;
}

type ProfileFieldErrors = Partial<
  Record<keyof ProfileFormValues | "image", string>
>;

function inputClasses(hasError?: boolean) {
  return cn(
    "h-11 w-full rounded-xl border bg-background px-3.5 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:cursor-not-allowed disabled:opacity-60",
    hasError ? "border-destructive" : "border-input"
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

function validateProfileForm(values: ProfileFormValues): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Name is required.";
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Name must not exceed ${MAX_NAME_LENGTH} characters.`;
  }

  const phone = values.phone.trim();
  if (phone) {
    if (phone.length > MAX_PHONE_LENGTH) {
      errors.phone = `Phone must not exceed ${MAX_PHONE_LENGTH} characters.`;
    } else if (!/^[0-9+\-().\s]+$/.test(phone)) {
      errors.phone =
        "Phone can only contain numbers, spaces, +, -, parentheses, and periods.";
    } else {
      const digitCount = (phone.match(/\d/g) || []).length;
      if (digitCount < 6 || digitCount > 15) {
        errors.phone = "Phone must contain between 6 and 15 digits.";
      }
    }
  }

  const address = values.address.trim();
  if (address.length > MAX_ADDRESS_LENGTH) {
    errors.address = `Address must not exceed ${MAX_ADDRESS_LENGTH} characters.`;
  }

  return errors;
}

function validateProfileImage(file: File): string | undefined {
  if (!(PROFILE_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "Only JPEG, PNG and WebP images are allowed.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Image size must not exceed 5 MB.";
  }

  return undefined;
}

function ProfileLoadingSkeleton() {
  return (
    <section
      aria-label="Loading profile"
      aria-busy="true"
      className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm shadow-forest/5 sm:p-8"
    >
      <div className="flex items-center gap-3 border-b border-border/70 pb-5">
        <div className="size-10 animate-pulse rounded-xl bg-muted" />
        <div className="space-y-2">
          <div className="h-5 w-36 animate-pulse rounded-md bg-muted" />
          <div className="h-3.5 w-56 animate-pulse rounded-md bg-muted" />
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-5">
          <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-28 w-full animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="space-y-3">
          <div className="aspect-square w-full animate-pulse rounded-2xl bg-muted" />
          <div className="h-11 w-full animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </section>
  );
}

function ProfileLoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <section className="rounded-3xl border border-destructive/25 bg-card p-8 text-center shadow-sm shadow-forest/5">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-7" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-bold tracking-tight text-charcoal">
        Unable to load your profile
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        onClick={onRetry}
        className="mt-6 h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try again
      </Button>
    </section>
  );
}

export function ProfileForm() {
  const router = useRouter();
  const { refetch } = useSession();

  const [loadStatus, setLoadStatus] = useState<
    "loading" | "success" | "error"
  >("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [values, setValues] = useState<ProfileFormValues>({
    name: "",
    phone: "",
    address: "",
  });
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const data = await getCustomerProfile(controller.signal);
        if (controller.signal.aborted) return;

        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
          previewUrlRef.current = null;
        }

        setProfile(data);
        setValues({
          name: data.name ?? "",
          phone: data.phone ?? "",
          address: data.address ?? "",
        });
        setImageFile(null);
        setImagePreviewUrl(null);
        setImageRemoved(false);
        setFieldErrors({});
        setSubmitError(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        setLoadStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading your profile."
        );
        setLoadStatus("error");
      }
    }

    void loadProfile();

    return () => controller.abort();
  }, [reloadToken]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const handleRetry = () => {
    setLoadStatus("loading");
    setLoadError(null);
    setReloadToken((token) => token + 1);
  };

  const setFieldValue = (field: keyof ProfileFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
    setSubmitError(null);
  };

  const clearSelectedPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    const imageError = validateProfileImage(file);
    if (imageError) {
      clearSelectedPreview();
      setFieldErrors((prev) => ({ ...prev, image: imageError }));
      setSubmitError(null);
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setImageFile(file);
    setImagePreviewUrl(previewUrl);
    setImageRemoved(false);
    setFieldErrors((prev) =>
      prev.image ? { ...prev, image: undefined } : prev
    );
    setSubmitError(null);
  };

  const handleRemoveImage = () => {
    clearSelectedPreview();
    setImageRemoved(Boolean(profile?.image));
    setFieldErrors((prev) =>
      prev.image ? { ...prev, image: undefined } : prev
    );
    setSubmitError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const errors = validateProfileForm(values);
    setFieldErrors(errors);

    if (Object.values(errors).some(Boolean)) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const payload: UpdateCustomerProfilePayload = {
        name: values.name.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
      };

      if (imageFile) {
        const uploadedImage = await uploadCustomerProfileImage(imageFile);
        payload.image = uploadedImage.url;
      } else if (imageRemoved) {
        payload.image = "";
      }

      const updatedProfile = await updateCustomerProfile(payload);

      setProfile(updatedProfile);
      setValues({
        name: updatedProfile.name ?? "",
        phone: updatedProfile.phone ?? "",
        address: updatedProfile.address ?? "",
      });
      clearSelectedPreview();
      setImageRemoved(false);
      setFieldErrors({});
      setSubmitError(null);

      await refetch();
      router.refresh();
      toast.success("Profile updated successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update your profile. Please try again.";

      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadStatus === "loading") {
    return <ProfileLoadingSkeleton />;
  }

  if (loadStatus === "error" || !profile) {
    return (
      <ProfileLoadError
        message={
          loadError ?? "Something went wrong while loading your profile."
        }
        onRetry={handleRetry}
      />
    );
  }

  const existingImageUrl =
    !imageRemoved && profile.image && profile.image.trim()
      ? profile.image
      : null;
  const previewSrc = imagePreviewUrl ?? existingImageUrl;
  const hasPreview = Boolean(previewSrc);

  return (
    <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm shadow-forest/5 sm:p-8">
      <div className="flex items-center gap-3 border-b border-border/70 pb-5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-lime/25 text-forest">
          <UserRound className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-charcoal sm:text-2xl">
            My Profile
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Manage your personal information and profile photo.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Could not update profile</p>
              <p className="mt-0.5 text-xs">{submitError}</p>
            </div>
          </div>
        )}

        <fieldset disabled={isSubmitting} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Name */}
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-sm font-semibold text-charcoal"
                  >
                    Full Name
                  </label>
                  <div className="relative mt-1.5">
                    <User
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      id="profile-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={values.name}
                      onChange={(event) =>
                        setFieldValue("name", event.target.value)
                      }
                      placeholder="Amina Rahman"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={
                        fieldErrors.name ? "profile-name-error" : undefined
                      }
                      className={cn(
                        inputClasses(Boolean(fieldErrors.name)),
                        "pl-10"
                      )}
                    />
                  </div>
                  <FieldError
                    id="profile-name-error"
                    message={fieldErrors.name}
                  />
                </div>

                {/* Email (read-only) */}
                <div>
                  <label
                    htmlFor="profile-email"
                    className="block text-sm font-semibold text-charcoal"
                  >
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      id="profile-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      readOnly
                      value={profile.email ?? ""}
                      placeholder="you@example.com"
                      aria-describedby="profile-email-note"
                      className={cn(
                        inputClasses(false),
                        "cursor-not-allowed bg-muted/50 pl-10 text-muted-foreground"
                      )}
                    />
                  </div>
                  <p
                    id="profile-email-note"
                    className="mt-1.5 text-xs text-muted-foreground"
                  >
                    Email cannot be changed here.
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-sm font-semibold text-charcoal"
                >
                  Phone Number{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <div className="relative mt-1.5">
                  <Phone
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(event) =>
                      setFieldValue("phone", event.target.value)
                    }
                    placeholder="e.g. +1 (555) 123-4567"
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={
                      fieldErrors.phone ? "profile-phone-error" : undefined
                    }
                    className={cn(
                      inputClasses(Boolean(fieldErrors.phone)),
                      "pl-10"
                    )}
                  />
                </div>
                <FieldError
                  id="profile-phone-error"
                  message={fieldErrors.phone}
                />
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="profile-address"
                  className="block text-sm font-semibold text-charcoal"
                >
                  Address{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <div className="relative mt-1.5">
                  <MapPin
                    className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <textarea
                    id="profile-address"
                    name="address"
                    rows={4}
                    autoComplete="street-address"
                    value={values.address}
                    onChange={(event) =>
                      setFieldValue("address", event.target.value)
                    }
                    placeholder="Street address, apartment/suite, city, and delivery notes"
                    aria-invalid={Boolean(fieldErrors.address)}
                    aria-describedby={
                      fieldErrors.address ? "profile-address-error" : undefined
                    }
                    className={cn(
                      inputClasses(Boolean(fieldErrors.address)),
                      "h-auto min-h-28 resize-y py-3 pl-10 leading-relaxed"
                    )}
                  />
                </div>
                <FieldError
                  id="profile-address-error"
                  message={fieldErrors.address}
                />
              </div>
            </div>

            {/* Image */}
            <div className="space-y-2">
              <label
                htmlFor="profile-image"
                className="block text-sm font-semibold text-charcoal"
              >
                Profile Photo
              </label>

              <div
                className={cn(
                  "relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-cream/70",
                  fieldErrors.image ? "border-destructive" : "border-border"
                )}
              >
                {previewSrc ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewSrc}
                      alt="Profile preview"
                      className="size-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      disabled={isSubmitting}
                      aria-label="Remove profile image"
                      className="absolute top-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-sm transition-colors hover:bg-white hover:text-destructive focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center px-5 text-center">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-lime/30 text-forest">
                      <ImageIcon className="size-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-charcoal">
                      No profile photo
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      JPEG, PNG or WebP up to 5 MB
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                id="profile-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={isSubmitting}
                className="sr-only"
                aria-invalid={Boolean(fieldErrors.image)}
                aria-describedby={
                  fieldErrors.image ? "profile-image-error" : undefined
                }
              />

              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="w-full gap-2 rounded-full border-forest/20 text-forest hover:border-forest/40 hover:bg-forest/5"
              >
                <Upload className="size-4" aria-hidden="true" />
                {hasPreview ? "Change photo" : "Choose photo"}
              </Button>

              {imageFile && (
                <p className="truncate text-xs text-muted-foreground">
                  {imageFile.name}
                </p>
              )}

              {hasPreview && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={isSubmitting}
                  className="w-full rounded-full px-3 py-2 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                >
                  Remove photo
                </button>
              )}

              <FieldError
                id="profile-image-error"
                message={fieldErrors.image}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 min-w-44 gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Saving changes...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
