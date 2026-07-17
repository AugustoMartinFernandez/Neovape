import { db } from "../firebase/config";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";

// Trae las 10 reseñas más recientes de un producto.
export const obtenerResenasDeProducto = async (productId) => {
  const q = query(
    collection(db, "reviews"),
    where("productId", "==", productId),
    orderBy("createdAt", "desc"),
    limit(10)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const obtenerRatingsDeProducto = async (productId) => {
  const q = query(collection(db, "reviews"), where("productId", "==", productId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => Number(doc.data().rating));
};

// Crea una reseña con la marca de tiempo del servidor y devuelve su id.
export const crearResena = async (resena) => {
  const docRef = await addDoc(collection(db, "reviews"), {
    ...resena,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};
