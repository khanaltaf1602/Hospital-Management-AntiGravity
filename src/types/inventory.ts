export interface Product {
    id: string;
    name: string;
    batchNumber: string;
    category: string;
    manufacturer: string;
    price: number;
    stock: number;
    expiryDate: string;
    minStockLevel: number; // For low stock alerts
}

export type InventoryAction =
    | { type: 'ADD_PRODUCT'; payload: Product }
    | { type: 'UPDATE_PRODUCT'; payload: Product }
    | { type: 'DELETE_PRODUCT'; payload: string } // id
    | { type: 'UPDATE_STOCK'; payload: { id: string; quantity: number } };
