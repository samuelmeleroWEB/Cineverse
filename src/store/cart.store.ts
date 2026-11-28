import { create } from "zustand"; // para crear el store global
// tipos de items
export type CartItemTicket = {
  id: string; // id interno del carrito
  type: "ticket";
  movieId: string;
  movieTitle: string;
  sessionId: string;
  sessionDateTime: string;
  roomName: string;
  seats: string[]; // ["A1", "A2", ...]
  pricePerSeat: number;
  total: number;
};
// tipos de menus
export type CartItemMenu = {
  id: string;
  type: "menu";
  menuId: string;
  name: string;
  quantity: number;
  pricePerUnit: number;
  total: number;
};
// union de tipos, 
export type CartItem = CartItemTicket | CartItemMenu;
type CartItemInput =
  | (Omit<CartItemTicket, "id" | "total"> & { total?: number })
  | (Omit<CartItemMenu, "id" | "total" | "quantity" | "pricePerUnit"> & {
      quantity?: number | null;
      pricePerUnit?: number | null;
      price?: number | null;
      total?: number;
    });

// estado del carrito
interface CartState {
  items: CartItem[];
  addItem: (item: CartItemInput) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalAmount: () => number;
}
//  usamos aqui zustand para mantener la persistencia del carrito
// set actualiza el estado y get lo lee
export const useCartStore = create<CartState>((set, get) => ({
  items: [], // carrito vacio , asi empieza

  addItem: (item) => {
    const id = crypto.randomUUID?.() ?? String(Date.now()); //usamos UUID si el navegador lo soporta si no usaremos la fecha actual, garantiza ids unicos

    let withTotal: CartItem;

    if (item.type === "ticket") {
      const pricePerSeat = item.pricePerSeat ?? 0;
      const seatsCount = item.seats?.length ?? 0;
      withTotal = { ...item, id, total: pricePerSeat * seatsCount };
    } else {
      const quantity = item.quantity ?? 1;
      const pricePerUnit = item.pricePerUnit ?? item.price ?? 0;
      withTotal = { ...item, id, pricePerUnit, quantity, total: pricePerUnit * quantity };
    }

    set((state) => ({ // añade el nuevo producto y mantiene los existentes
      items: [...state.items, withTotal],
    }));
  },

  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((i) => i.id !== id),
    })),

  clearCart: () => set({ items: [] }),

  totalItems: () => get().items.length,

  totalAmount: () => get().items.reduce((acc, item) => acc + item.total, 0), // suma el total
}));
