"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Loader2, Store, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { validatePhoneNumber } from "@/lib/profile-validation";
import { cn } from "@/lib/utils";
import { createAdminStore } from "@/services/admin/stores/stores";

const MAX_STORE_NAME_LENGTH = 120;
const MAX_STORE_DESCRIPTION_LENGTH = 1000;
const MAX_STORE_ADDRESS_LENGTH = 300;
const MAX_STORE_LOGO_LENGTH = 2048;
const MAX_STORE_EMAIL_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface CreateStoreFormValues {
  name: string;
  description: string;
  address: string;
  contactNumber: string;
  logo: string;
  email: string;
}

type CreateStoreFieldErrors = Partial<
  Record<keyof CreateStoreFormValues, string>
>;

export interface CreateStoreDialogProps {
  onClose: () => void;
  onSuccess: () => void;
}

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

function isValidStoreLogoInput(value: string): boolean {
  if (value.startsWith("/")) {
    return !value.startsWith("//") && value !== "/" && !/\s/.test(value);
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateCreateStoreForm(
  values: CreateStoreFormValues
): CreateStoreFieldErrors {
  const errors: CreateStoreFieldErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Store name is required.";
  } else if (name.length > MAX_STORE_NAME_LENGTH) {
    errors.name = `Store name must not exceed ${MAX_STORE_NAME_LENGTH} characters.`;
  }

  const description = values.description.trim();
  if (!description) {
    errors.description = "Description is required.";
  } else if (description.length > MAX_STORE_DESCRIPTION_LENGTH) {
    errors.description = `Description must not exceed ${MAX_STORE_DESCRIPTION_LENGTH} characters.`;
  }

  const address = values.address.trim();
  if (!address) {
    errors.address = "Address is required.";
  } else if (address.length > MAX_STORE_ADDRESS_LENGTH) {
    errors.address = `Address must not exceed ${MAX_STORE_ADDRESS_LENGTH} characters.`;
  }

  const contactError = validatePhoneNumber(values.contactNumber, {
    required: true,
    label: "Contact number",
  });
  if (contactError) {
    errors.contactNumber = contactError;
  }

  const logo = values.logo.trim();
  if (logo) {
    if (logo.length > MAX_STORE_LOGO_LENGTH) {
      errors.logo = `Logo URL must not exceed ${MAX_STORE_LOGO_LENGTH} characters.`;
    } else if (!isValidStoreLogoInput(logo)) {
      errors.logo =
        "Logo must be a valid http(s) URL or a relative image path starting with /.";
    }
  }

  const email = values.email.trim();
  if (email) {
    if (email.length > MAX_STORE_EMAIL_LENGTH) {
      errors.email = `Email must not exceed ${MAX_STORE_EMAIL_LENGTH} characters.`;
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = "Please enter a valid email address.";
    }
  }

  return errors;
}

export function CreateStoreDialog({
  onClose,
  onSuccess,
}: CreateStoreDialogProps) {
  const [values, setValues] = useState<CreateStoreFormValues>({
    name: "",
    description: "",
    address: "",
    contactNumber: "",
    logo: "",
    email: "",
  });
  const [errors, setErrors] = useState<CreateStoreFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (
    field: keyof CreateStoreFormValues,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateCreateStoreForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const normalizedLogo = values.logo.trim();
      const normalizedEmail = values.email.trim().toLowerCase();

      const created = await createAdminStore({
        name: values.name.trim(),
        description: values.description.trim(),
        address: values.address.trim(),
        contactNumber: values.contactNumber.trim(),
        logo: normalizedLogo ? normalizedLogo : null,
        email: normalizedEmail ? normalizedEmail : null,
      });

      toast.success(
        `${created.name?.trim() || values.name.trim()} created successfully.`
      );
      onSuccess();
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Unable to create store. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
          <Dialog.Popup className="my-auto w-full max-w-lg rounded-3xl border border-border/80 bg-card p-5 shadow-2xl shadow-forest/15 outline-none transition-all duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                  <Store className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <Dialog.Title className="text-lg font-bold tracking-tight text-charcoal">
                    Create New Store
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Add a store to GreenBasket. You can assign a manager after
                    creating it.
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                type="button"
                disabled={isSubmitting}
                aria-label="Close dialog"
                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="create-store-name"
                  className="mb-1.5 block text-sm font-medium text-charcoal"
                >
                  Store Name <span className="text-destructive">*</span>
                </label>
                <input
                  id="create-store-name"
                  type="text"
                  value={values.name}
                  onChange={(event) =>
                    handleFieldChange("name", event.target.value)
                  }
                  disabled={isSubmitting}
                  placeholder="e.g., Fresh Valley Market"
                  maxLength={MAX_STORE_NAME_LENGTH}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "create-store-name-error" : undefined
                  }
                  className={inputClasses(Boolean(errors.name))}
                />
                <FieldError
                  id="create-store-name-error"
                  message={errors.name}
                />
              </div>

              <div>
                <label
                  htmlFor="create-store-description"
                  className="mb-1.5 block text-sm font-medium text-charcoal"
                >
                  Description <span className="text-destructive">*</span>
                </label>
                <textarea
                  id="create-store-description"
                  rows={3}
                  value={values.description}
                  onChange={(event) =>
                    handleFieldChange("description", event.target.value)
                  }
                  disabled={isSubmitting}
                  placeholder="Describe what this store offers..."
                  maxLength={MAX_STORE_DESCRIPTION_LENGTH}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description
                      ? "create-store-description-error"
                      : undefined
                  }
                  className={cn(
                    "w-full resize-none rounded-xl border bg-background px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:cursor-not-allowed disabled:opacity-60",
                    errors.description ? "border-destructive" : "border-input"
                  )}
                />
                <FieldError
                  id="create-store-description-error"
                  message={errors.description}
                />
              </div>

              <div>
                <label
                  htmlFor="create-store-address"
                  className="mb-1.5 block text-sm font-medium text-charcoal"
                >
                  Address <span className="text-destructive">*</span>
                </label>
                <input
                  id="create-store-address"
                  type="text"
                  value={values.address}
                  onChange={(event) =>
                    handleFieldChange("address", event.target.value)
                  }
                  disabled={isSubmitting}
                  placeholder="123 Orchard Lane, Austin, TX"
                  maxLength={MAX_STORE_ADDRESS_LENGTH}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={
                    errors.address ? "create-store-address-error" : undefined
                  }
                  className={inputClasses(Boolean(errors.address))}
                />
                <FieldError
                  id="create-store-address-error"
                  message={errors.address}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="create-store-contact"
                    className="mb-1.5 block text-sm font-medium text-charcoal"
                  >
                    Contact Number <span className="text-destructive">*</span>
                  </label>
                  <input
                    id="create-store-contact"
                    type="tel"
                    value={values.contactNumber}
                    onChange={(event) =>
                      handleFieldChange("contactNumber", event.target.value)
                    }
                    disabled={isSubmitting}
                    placeholder="+1 (512) 555-0199"
                    aria-invalid={Boolean(errors.contactNumber)}
                    aria-describedby={
                      errors.contactNumber
                        ? "create-store-contact-error"
                        : undefined
                    }
                    className={inputClasses(Boolean(errors.contactNumber))}
                  />
                  <FieldError
                    id="create-store-contact-error"
                    message={errors.contactNumber}
                  />
                </div>

                <div>
                  <label
                    htmlFor="create-store-email"
                    className="mb-1.5 block text-sm font-medium text-charcoal"
                  >
                    Email{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="create-store-email"
                    type="email"
                    value={values.email}
                    onChange={(event) =>
                      handleFieldChange("email", event.target.value)
                    }
                    disabled={isSubmitting}
                    placeholder="store@example.com"
                    maxLength={MAX_STORE_EMAIL_LENGTH}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "create-store-email-error" : undefined
                    }
                    className={inputClasses(Boolean(errors.email))}
                  />
                  <FieldError
                    id="create-store-email-error"
                    message={errors.email}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="create-store-logo"
                  className="mb-1.5 block text-sm font-medium text-charcoal"
                >
                  Logo URL{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <input
                  id="create-store-logo"
                  type="url"
                  value={values.logo}
                  onChange={(event) =>
                    handleFieldChange("logo", event.target.value)
                  }
                  disabled={isSubmitting}
                  placeholder="https://example.com/logo.png or /images/store.png"
                  maxLength={MAX_STORE_LOGO_LENGTH}
                  aria-invalid={Boolean(errors.logo)}
                  aria-describedby={
                    errors.logo ? "create-store-logo-error" : undefined
                  }
                  className={inputClasses(Boolean(errors.logo))}
                />
                <FieldError
                  id="create-store-logo-error"
                  message={errors.logo}
                />
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="h-10 rounded-full px-5"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-10 gap-2 rounded-full bg-forest px-5 font-semibold text-cream hover:bg-forest/90"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Creating...
                    </>
                  ) : (
                    "Create Store"
                  )}
                </Button>
              </div>
            </form>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
