export const PRODUCT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PRODUCT_NAME_LENGTH = 150;
const MAX_PRODUCT_DESCRIPTION_LENGTH = 2000;
const MAX_PRODUCT_UNIT_LENGTH = 50;

export interface ProductFormValues {
  name: string;
  description: string;
  categoryId: string;
  price: string;
  discountedPrice: string;
  unit: string;
  stockQuantity: string;
}

export interface ProductFormFieldErrors {
  name?: string;
  description?: string;
  categoryId?: string;
  price?: string;
  discountedPrice?: string;
  unit?: string;
  stockQuantity?: string;
  image?: string;
}

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  name: "",
  description: "",
  categoryId: "",
  price: "",
  discountedPrice: "",
  unit: "",
  stockQuantity: "",
};

function parseNumericInput(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function validateImageFile(file: File | null): string | undefined {
  if (!file) {
    return "Please choose a product image.";
  }

  if (
    !(PRODUCT_IMAGE_TYPES as readonly string[]).includes(file.type)
  ) {
    return "Only JPEG, PNG and WebP images are allowed.";
  }

  if (file.size > MAX_PRODUCT_IMAGE_BYTES) {
    return "Image size must not exceed 5 MB.";
  }

  return undefined;
}

export interface ValidateProductFormOptions {
  requireImage?: boolean;
}

export function validateProductForm(
  values: ProductFormValues,
  imageFile: File | null,
  options: ValidateProductFormOptions = {}
): ProductFormFieldErrors {
  const errors: ProductFormFieldErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Please enter the product name.";
  } else if (name.length > MAX_PRODUCT_NAME_LENGTH) {
    errors.name = `Product name must not exceed ${MAX_PRODUCT_NAME_LENGTH} characters.`;
  }

  const description = values.description.trim();
  if (!description) {
    errors.description = "Please enter a product description.";
  } else if (description.length > MAX_PRODUCT_DESCRIPTION_LENGTH) {
    errors.description = `Description must not exceed ${MAX_PRODUCT_DESCRIPTION_LENGTH} characters.`;
  }

  if (!values.categoryId) {
    errors.categoryId = "Please select a category.";
  }

  const price = parseNumericInput(values.price);
  if (price === null || price <= 0) {
    errors.price = "Price must be a positive number.";
  }

  const discountedPriceRaw = values.discountedPrice.trim();
  if (discountedPriceRaw) {
    const discountedPrice = parseNumericInput(discountedPriceRaw);

    if (discountedPrice === null || discountedPrice <= 0) {
      errors.discountedPrice = "Discounted price must be a positive number.";
    } else if (price !== null && price > 0 && discountedPrice >= price) {
      errors.discountedPrice =
        "Discounted price must be less than the regular price.";
    }
  }

  const unit = values.unit.trim();
  if (!unit) {
    errors.unit = "Please enter a unit (e.g. 1 kg, 500 ml).";
  } else if (unit.length > MAX_PRODUCT_UNIT_LENGTH) {
    errors.unit = `Unit must not exceed ${MAX_PRODUCT_UNIT_LENGTH} characters.`;
  }

  const stockRaw = values.stockQuantity.trim();
  const stockQuantity = /^\d+$/.test(stockRaw) ? Number(stockRaw) : null;
  if (
    stockQuantity === null ||
    !Number.isSafeInteger(stockQuantity) ||
    stockQuantity < 0
  ) {
    errors.stockQuantity = "Stock quantity must be a non-negative whole number.";
  }

  const { requireImage = true } = options;
  if (requireImage) {
    const imageError = validateImageFile(imageFile);
    if (imageError) {
      errors.image = imageError;
    }
  } else if (imageFile) {
    const imageError = validateImageFile(imageFile);
    if (imageError) {
      errors.image = imageError;
    }
  }

  return errors;
}
