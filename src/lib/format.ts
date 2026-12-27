export const formatTaka = (value: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value);
export const formatDate = (value: string | Date) => new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(new Date(value));
