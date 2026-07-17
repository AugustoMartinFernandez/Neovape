import { db } from "../firebase/config";
import { collection, doc, getDoc, runTransaction } from "firebase/firestore";

export const crearOrdenConStock = async (orden, items) => {
  return await runTransaction(db, async (transaction) => {
    // Firestore exige que TODAS las lecturas ocurran antes de cualquier escritura.
    const productRefs = items.map((item) => doc(db, "products", item.id));
    const snapshots = await Promise.all(
      productRefs.map((productRef) => transaction.get(productRef))
    );

    // Validamos contra el stock real de la base, no contra el que quedó
    // cacheado en el carrito al agregar el producto.
    const nuevosStocks = snapshots.map((snapshot, i) => {
      const item = items[i];
      if (!snapshot.exists()) {
        const error = new Error(
          `El producto "${item.title}" ya no está disponible.`
        );
        error.name = "StockInsuficiente";
        throw error;
      }
      const stockActual = snapshot.data().stock;
      if (stockActual < item.quantity) {
        const error = new Error(
          stockActual === 0
            ? `"${item.title}" se quedó sin stock.`
            : `No hay stock suficiente de "${item.title}": quedan ${stockActual} y pediste ${item.quantity}.`
        );
        error.name = "StockInsuficiente";
        throw error;
      }
      return stockActual - item.quantity;
    });

    nuevosStocks.forEach((nuevoStock, i) => {
      transaction.update(productRefs[i], { stock: nuevoStock });
    });

    const orderRef = doc(collection(db, "orders"));
    transaction.set(orderRef, orden);
    return orderRef.id;
  });
};

// Trae una orden por su id, o null si no existe.
export const obtenerOrdenPorId = async (id) => {
  const snap = await getDoc(doc(db, "orders", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
};
