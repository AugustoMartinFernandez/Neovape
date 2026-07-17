import { db } from "../firebase/config";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  where,
} from "firebase/firestore";

// Trae todos los productos, si se pasa una categoría, solo los de esa categoría.
export const obtenerProductos = async (categoria) => {
  let q = collection(db, "products");
  if (categoria) {
    q = query(q, where("category", "==", categoria));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// Trae un producto por su id, o null si no existe.
export const obtenerProductoPorId = async (id) => {
  const docSnap = await getDoc(doc(db, "products", id));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() };
};
