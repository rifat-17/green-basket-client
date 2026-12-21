"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { validatePhoneNumber } from "@/lib/profile-validation";
import { cn } from "@/lib/utils";
import { isValidImageSrc } from "@/types/product";
import {
  getAdminProfile,
  updateAdminProfile,
  type AdminProfile,
} from "@/services/admin/profile/profile";

const MAX_NAME_LENGTH = 100;
const MAX_ADDRESS_LENGTH = 300;

interface ProfileFormValues {
  name: string;
  phone: string;
  address: string;
}

type ProfileFieldErrors = Partial<Record<keyof ProfileFormValues, string>>;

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

  const phoneError = validatePhoneNumber(values.phone, {
    required: false,
    label: "Phone",
  });
  if (phoneError) {
    errors.phone = phoneError;
  }

  const address = values.address.trim();
  if (address.length > MAX_ADDRESS_LENGTH) {
    errors.address = `Address must not exceed ${MAX_ADDRESS_LENGTH} characters.`;
  }

  return errors;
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
          <div className="h-5 w-32 animate-pulse rounded-md bg-muted" />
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
    <section
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-destructive/25 bg-card/70 px-6 py-14 text-center shadow-sm"
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-charcoal">
        Unable to load profile
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{message}</p>
      <Button
        type="button"
        onClick={onRetry}
        className="mt-5 h-10 gap-2 rounded-full bg-forest px-5 font-semibold text-cream hover:bg-forest/90"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try Again
      </Button>
    </section>
  );
}

export function AdminProfileForm() {
  const router = useRouter();
  const { refetch } = useSession();

  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [values, setValues] = useState<ProfileFormValues>({
    name: "",
    phone: "",
    address: "",
  });
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const applyProfile = useCallback((nextProfile: AdminProfile) => {
    setProfile(nextProfile);
    setValues({
      name: nextProfile.name ?? "",
      phone: nextProfile.phone ?? "",
      address: nextProfile.address ?? "",
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const data = await getAdminProfile(controller.signal);

        if (!controller.signal.aborted) {
          applyProfile(data);
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }

        setLoadError(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load your profile. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => controller.abort();
  }, [applyProfile, reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const handleFieldChange = (field: keyof ProfileFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || !profile) return;

    const validationErrors = validateProfileForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    setFieldErrors({});

    try {
      await updateAdminProfile({
        name: values.name.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
      });

      // Refresh displayed profile from the backend after update.
      const refreshed = await getAdminProfile();
      applyProfile(refreshed);

      await refetch();
      router.refresh();
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Unable to update profile. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <ProfileLoadingSkeleton />;
  }

  if (loadError || !profile) {
    return (
      <ProfileLoadError
        message={
          loadError ?? "Unable to load your profile. Please try again."
        }
        onRetry={handleRetry}
      />
    );
  }

  const hasValidImage = isValidImageSrc(profile.image);

  return (
    <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm shadow-forest/5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
            <UserRound className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Admin Profile
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Manage your personal contact information.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/25 px-3 py-1 text-xs font-semibold text-forest">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Administrator
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]"
      >
        <div className="space-y-5">
          <div>
            <label
              htmlFor="admin-profile-name"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-charcoal"
            >
              <User className="size-4 text-forest" aria-hidden="true" />
              Full Name
            </label>
            <input
              id="admin-profile-name"
              type="text"
              value={values.name}
              onChange={(e) => handleFieldChange("name", e.target.value)}
              placeholder="Enter your full name"
              maxLength={MAX_NAME_LENGTH}
              disabled={isSaving}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "admin-profile-name-error" : undefined
              }
              className={inputClasses(Boolean(fieldErrors.name))}
            />
            <FieldError
              id="admin-profile-name-error"
              message={fieldErrors.name}
            />
          </div>

          <div>
            <label
              htmlFor="admin-profile-email"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-charcoal"
            >
              <Mail className="size-4 text-forest" aria-hidden="true" />
              Email Address
            </label>
            <input
              id="admin-profile-email"
              type="email"
              value={profile.email ?? ""}
              readOnly
              disabled
              aria-readonly="true"
              className={inputClasses(false)}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Email address is managed by your account and cannot be changed.
            </p>
          </div>

          <div>
            <label
              htmlFor="admin-profile-phone"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-charcoal"
            >
              <Phone className="size-4 text-forest" aria-hidden="true" />
              Phone Number
            </label>
            <input
              id="admin-profile-phone"
              type="tel"
              value={values.phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              placeholder="e.g. +1 (555) 123-4567"
              disabled={isSaving}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? "admin-profile-phone-error" : undefined
              }
              className={inputClasses(Boolean(fieldErrors.phone))}
            />
            <FieldError
              id="admin-profile-phone-error"
              message={fieldErrors.phone}
            />
          </div>

          <div>
            <label
              htmlFor="admin-profile-address"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-charcoal"
            >
              <MapPin className="size-4 text-forest" aria-hidden="true" />
              Address
            </label>
            <textarea
              id="admin-profile-address"
              rows={4}
              value={values.address}
              onChange={(e) => handleFieldChange("address", e.target.value)}
              placeholder="Enter your address"
              maxLength={MAX_ADDRESS_LENGTH}
              disabled={isSaving}
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={
                fieldErrors.address ? "admin-profile-address-error" : undefined
              }
              className={cn(
                "w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:cursor-not-allowed disabled:opacity-60",
                fieldErrors.address ? "border-destructive" : "border-input"
              )}
            />
            <FieldError
              id="admin-profile-address-error"
              message={fieldErrors.address}
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              size="lg"
              disabled={isSaving}
              className="h-11 gap-2 rounded-full bg-forest px-7 font-semibold text-cream shadow-sm hover:bg-forest/90"
            >
              {isSaving ? (
                <>
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Saving Changes...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border/80 bg-cream/60 p-4 text-center">
            <div className="mx-auto flex aspect-square w-full max-w-56 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40">
              {hasValidImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.image!}
                  alt={profile.name?.trim() || "Admin profile photo"}
                  className="size-full object-cover"
                />
              ) : (
                <UserRound
                  className="size-16 text-muted-foreground/60"
                  aria-hidden="true"
                />
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-charcoal">
              {profile.name?.trim() || "Admin User"}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {profile.email ?? "—"}
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
