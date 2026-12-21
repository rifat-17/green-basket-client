"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import {
  AlertCircle,
  Loader2,
  PackageOpen,
  Pencil,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  PRODUCT_IMAGE_TYPES,
  validateImageFile,
  validateProductForm,
  type ProductFormFieldErrors,
  type ProductFormValues,
} from "@/lib/product-validation";
import { cn } from "@/lib/utils";
import { fetchActiveCategories } from "@/services/categories";
import { updateProduct } from "@/services/store-manager/products/products";
import type { Category } from "@/types/category";
import { isValidImageSrc } from "@/types/product";
import type { StoreProduct } from "@/types/store-manager/products/product";

export interface EditProductDialogProps {
  product: StoreProduct;
  onClose: () => void;
  onUpdated: (product: StoreProduct) => void;
}

type CategoriesStatus = "loading" | "success" | "error";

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

function productToFormValues(product: StoreProduct): ProductFormValues {
  return {
    name: product.name,
    description: product.description,
    categoryId: product.categoryId,
    price: String(product.price),
    discountedPrice:
      product.discountedPrice !== null &&
      product.discountedPrice !== undefined
        ? String(product.discountedPrice)
        : "",
    unit: product.unit,
    stockQuantity: String(product.stockQuantity),
  };
}

export function EditProductDialog({
  product,
  onClose,
  onUpdated,
}: EditProductDialogProps) {
  const [values, setValues] = useState<ProductFormValues>(() =>
    productToFormValues(product)
  );
  const [fieldErrors, setFieldErrors] = useState<ProductFormFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesStatus, setCategoriesStatus] =
    useState<CategoriesStatus>("loading");
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [categoriesReloadToken, setCategoriesReloadToken] = useState(0);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  const clearSelectedImage = () => {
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

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const data = await fetchActiveCategories(controller.signal);
        if (controller.signal.aborted) return;

        setCategories(Array.isArray(data) ? data : []);
        setCategoriesStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;

        setCategoriesError(
          error instanceof Error
            ? error.message
            : "Unable to load categories. Please try again."
        );
        setCategoriesStatus("error");
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, [categoriesReloadToken]);

  const setFieldValue = <K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
    setSubmitError(null);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    const imageError = validateImageFile(file);
    if (imageError) {
      clearSelectedImage();
      setFieldErrors((prev) => ({ ...prev, image: imageError }));
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setImageFile(file);
    setImagePreviewUrl(previewUrl);
    setFieldErrors((prev) =>
      prev.image ? { ...prev, image: undefined } : prev
    );
    setSubmitError(null);
  };

  const retryLoadCategories = () => {
    setCategoriesStatus("loading");
    setCategoriesError(null);
    setCategoriesReloadToken((token) => token + 1);
  };

  const categoriesEmpty =
    categoriesStatus === "success" && categories.length === 0;
  const categorySelectionDisabled =
    isSubmitting || categoriesStatus !== "success" || categories.length === 0;

  const handleClose = () => {
    if (isSubmitting || submittingRef.current) return;
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting || submittingRef.current) return;

    const errors = validateProductForm(values, imageFile, {
      requireImage: false,
    });
    setFieldErrors(errors);

    if (Object.values(errors).some(Boolean)) return;

    submittingRef.current = true;
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const updatedProduct = await updateProduct(
        product._id,
        values,
        imageFile
      );

      onUpdated(updatedProduct);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Unable to update product. Please try again.";

      setSubmitError(message);
      toast.error(message);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const productCategoryMissing =
    values.categoryId === product.categoryId &&
    categoriesStatus === "success" &&
    !categories.some((category) => category._id === product.categoryId);

  return (
    <Dialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting && !submittingRef.current) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <Dialog.Popup className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border/80 bg-card p-5 shadow-2xl shadow-forest/15 outline-none transition-all duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
                  <Pencil className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <Dialog.Title className="text-xl font-bold tracking-tight text-charcoal">
                    Edit Product
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    Update the product details for{" "}
                    <span className="font-medium text-charcoal">
                      {product.name}
                    </span>
                    .
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                disabled={isSubmitting}
                aria-label="Close edit product dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              >
                <X className="size-4.5" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Could not update product</p>
                    <p className="mt-0.5 text-xs">{submitError}</p>
                  </div>
                </div>
              )}

              <fieldset disabled={isSubmitting} className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="edit-product-name"
                        className="block text-sm font-semibold text-charcoal"
                      >
                        Product Name
                      </label>
                      <input
                        id="edit-product-name"
                        name="name"
                        type="text"
                        value={values.name}
                        onChange={(event) =>
                          setFieldValue("name", event.target.value)
                        }
                        placeholder="e.g. Organic Carrots"
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={
                          fieldErrors.name
                            ? "edit-product-name-error"
                            : undefined
                        }
                        className={cn(
                          "mt-1.5",
                          inputClasses(Boolean(fieldErrors.name))
                        )}
                      />
                      <FieldError
                        id="edit-product-name-error"
                        message={fieldErrors.name}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="edit-product-description"
                        className="block text-sm font-semibold text-charcoal"
                      >
                        Description
                      </label>
                      <textarea
                        id="edit-product-description"
                        name="description"
                        rows={4}
                        value={values.description}
                        onChange={(event) =>
                          setFieldValue("description", event.target.value)
                        }
                        placeholder="Describe the product, freshness and packaging details."
                        aria-invalid={Boolean(fieldErrors.description)}
                        aria-describedby={
                          fieldErrors.description
                            ? "edit-product-description-error"
                            : undefined
                        }
                        className={cn(
                          "mt-1.5 min-h-28 resize-y py-3",
                          inputClasses(Boolean(fieldErrors.description))
                        )}
                      />
                      <FieldError
                        id="edit-product-description-error"
                        message={fieldErrors.description}
                      />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="edit-product-category"
                          className="block text-sm font-semibold text-charcoal"
                        >
                          Category
                        </label>
                        <select
                          id="edit-product-category"
                          name="categoryId"
                          value={values.categoryId}
                          onChange={(event) =>
                            setFieldValue("categoryId", event.target.value)
                          }
                          disabled={categorySelectionDisabled}
                          aria-invalid={Boolean(fieldErrors.categoryId)}
                          aria-describedby={
                            fieldErrors.categoryId
                              ? "edit-product-category-error"
                              : undefined
                          }
                          className={cn(
                            "mt-1.5",
                            inputClasses(Boolean(fieldErrors.categoryId))
                          )}
                        >
                          <option value="" disabled>
                            {categoriesStatus === "loading"
                              ? "Loading categories..."
                              : categoriesStatus === "error"
                                ? "Unable to load categories"
                                : categoriesEmpty
                                  ? "No categories available"
                                  : "Select a category"}
                          </option>
                          {productCategoryMissing && (
                            <option value={product.categoryId}>
                              {product.categoryName} (current)
                            </option>
                          )}
                          {categories.map((category) => (
                            <option key={category._id} value={category._id}>
                              {category.name}
                            </option>
                          ))}
                        </select>

                        {categoriesStatus === "error" && (
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                            <span className="flex items-start gap-1.5">
                              <AlertCircle
                                className="mt-0.5 size-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              {categoriesError}
                            </span>
                            <button
                              type="button"
                              onClick={retryLoadCategories}
                              disabled={isSubmitting}
                              className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline disabled:opacity-60"
                            >
                              <RefreshCw
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Retry
                            </button>
                          </div>
                        )}

                        {categoriesEmpty && (
                          <p className="mt-2 flex items-start gap-1.5 rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-charcoal">
                            <AlertCircle
                              className="mt-0.5 size-3.5 shrink-0 text-forest"
                              aria-hidden="true"
                            />
                            No active categories are available right now.
                          </p>
                        )}

                        <FieldError
                          id="edit-product-category-error"
                          message={fieldErrors.categoryId}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-product-unit"
                          className="block text-sm font-semibold text-charcoal"
                        >
                          Unit
                        </label>
                        <input
                          id="edit-product-unit"
                          name="unit"
                          type="text"
                          value={values.unit}
                          onChange={(event) =>
                            setFieldValue("unit", event.target.value)
                          }
                          placeholder="e.g. 1 kg, 500 ml"
                          aria-invalid={Boolean(fieldErrors.unit)}
                          aria-describedby={
                            fieldErrors.unit
                              ? "edit-product-unit-error"
                              : undefined
                          }
                          className={cn(
                            "mt-1.5",
                            inputClasses(Boolean(fieldErrors.unit))
                          )}
                        />
                        <FieldError
                          id="edit-product-unit-error"
                          message={fieldErrors.unit}
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="edit-product-price"
                          className="block text-sm font-semibold text-charcoal"
                        >
                          Price
                        </label>
                        <input
                          id="edit-product-price"
                          name="price"
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          value={values.price}
                          onChange={(event) =>
                            setFieldValue("price", event.target.value)
                          }
                          placeholder="0.00"
                          aria-invalid={Boolean(fieldErrors.price)}
                          aria-describedby={
                            fieldErrors.price
                              ? "edit-product-price-error"
                              : undefined
                          }
                          className={cn(
                            "mt-1.5",
                            inputClasses(Boolean(fieldErrors.price))
                          )}
                        />
                        <FieldError
                          id="edit-product-price-error"
                          message={fieldErrors.price}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-product-discounted-price"
                          className="block text-sm font-semibold text-charcoal"
                        >
                          Discounted Price{" "}
                          <span className="font-normal text-muted-foreground">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="edit-product-discounted-price"
                          name="discountedPrice"
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          value={values.discountedPrice}
                          onChange={(event) =>
                            setFieldValue(
                              "discountedPrice",
                              event.target.value
                            )
                          }
                          placeholder="0.00"
                          aria-invalid={Boolean(fieldErrors.discountedPrice)}
                          aria-describedby={
                            fieldErrors.discountedPrice
                              ? "edit-product-discounted-price-error"
                              : undefined
                          }
                          className={cn(
                            "mt-1.5",
                            inputClasses(
                              Boolean(fieldErrors.discountedPrice)
                            )
                          )}
                        />
                        <FieldError
                          id="edit-product-discounted-price-error"
                          message={fieldErrors.discountedPrice}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-product-stock"
                          className="block text-sm font-semibold text-charcoal"
                        >
                          Stock Quantity
                        </label>
                        <input
                          id="edit-product-stock"
                          name="stockQuantity"
                          type="number"
                          inputMode="numeric"
                          min="0"
                          step="1"
                          value={values.stockQuantity}
                          onChange={(event) =>
                            setFieldValue("stockQuantity", event.target.value)
                          }
                          placeholder="0"
                          aria-invalid={Boolean(fieldErrors.stockQuantity)}
                          aria-describedby={
                            fieldErrors.stockQuantity
                              ? "edit-product-stock-error"
                              : undefined
                          }
                          className={cn(
                            "mt-1.5",
                            inputClasses(Boolean(fieldErrors.stockQuantity))
                          )}
                        />
                        <FieldError
                          id="edit-product-stock-error"
                          message={fieldErrors.stockQuantity}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="edit-product-image"
                      className="block text-sm font-semibold text-charcoal"
                    >
                      Product Image{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </label>

                    <div
                      className={cn(
                        "relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-cream/70",
                        fieldErrors.image
                          ? "border-destructive"
                          : "border-border"
                      )}
                    >
                      {imagePreviewUrl ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imagePreviewUrl}
                            alt="New product image preview"
                            className="size-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              clearSelectedImage();
                              setSubmitError(null);
                            }}
                            disabled={isSubmitting}
                            aria-label="Remove selected replacement image"
                            className="absolute top-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-sm transition-colors hover:bg-white hover:text-destructive focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </>
                      ) : isValidImageSrc(product.imageUrl) ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          sizes="240px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center px-5 text-center">
                          <span className="flex size-12 items-center justify-center rounded-2xl bg-lime/30 text-forest">
                            <PackageOpen className="size-5" aria-hidden="true" />
                          </span>
                          <p className="mt-3 text-sm font-semibold text-charcoal">
                            No image available
                          </p>
                        </div>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      id="edit-product-image"
                      name="image"
                      type="file"
                      accept={PRODUCT_IMAGE_TYPES.join(",")}
                      onChange={handleImageChange}
                      disabled={isSubmitting}
                      className="sr-only"
                      aria-invalid={Boolean(fieldErrors.image)}
                      aria-describedby={
                        fieldErrors.image
                          ? "edit-product-image-error"
                          : undefined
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
                      {imageFile ? "Change image" : "Replace image"}
                    </Button>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      JPEG, PNG or WebP up to 5 MB. Leave empty to keep the
                      current image.
                    </p>

                    <FieldError
                      id="edit-product-image-error"
                      message={fieldErrors.image}
                    />
                  </div>
                </div>
              </fieldset>

              <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="h-11 rounded-full border-border px-6 text-charcoal hover:border-forest/30 hover:bg-forest/5 hover:text-forest"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    categoriesStatus !== "success" ||
                    categories.length === 0
                  }
                  className="h-11 min-w-44 gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Saving changes...
                    </>
                  ) : (
                    "Save Changes"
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
