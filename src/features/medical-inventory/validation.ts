export type InventoryField = "medicine_name" | "expiry_date" | "quantity";
export type InventoryValues = Record<InventoryField, string>;
export type InventoryState = { errors: Partial<Record<InventoryField, string>>; message: string };
export type StockField = "medical_inventory_id" | "resident_id" | "purpose" | "quantity" | "confirmation";
export type StockValues = Record<StockField, string>;
export type StockState = { errors: Partial<Record<StockField, string>>; message: string };
const maxQuantity = 4294967295;

function integer(value: string, minimum: number): boolean {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) >= minimum && Number(value) <= maxQuantity;
}
function validId(value: string): boolean {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0;
}
export function validateInventory(values: InventoryValues, mode: "create" | "edit", today: string): InventoryState["errors"] {
  const errors: InventoryState["errors"] = {};
  if (!values.medicine_name.trim() || [...values.medicine_name.trim()].length > 255) errors.medicine_name = "Enter a medicine name of up to 255 characters.";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(values.expiry_date) ? new Date(`${values.expiry_date}T00:00:00Z`) : new Date(NaN);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== values.expiry_date || (mode === "create" && values.expiry_date < today)) errors.expiry_date = mode === "create" ? "Enter a valid expiry date that is today or later." : "Enter a valid expiry date.";
  if (!integer(values.quantity, 0)) errors.quantity = "Enter a whole number from 0 to 4294967295.";
  return errors;
}
export function validateStock(values: StockValues): StockState["errors"] {
  const errors: StockState["errors"] = {};
  if (!validId(values.medical_inventory_id)) errors.medical_inventory_id = "Select a medicine from the list.";
  if (!validId(values.resident_id)) errors.resident_id = "Select a resident from the list.";
  if (!values.purpose.trim() || [...values.purpose.trim()].length > 1000) errors.purpose = "Enter a purpose of up to 1000 characters.";
  if (!integer(values.quantity, 1)) errors.quantity = "Enter a release quantity of at least one.";
  if (values.confirmation !== "yes") errors.confirmation = "Confirm the stock release before submitting.";
  return errors;
}
