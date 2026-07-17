import { db } from "../firebase/config";
import { collection, addDoc } from "firebase/firestore";

// Guarda un mensaje de contacto (con su fecha) y devuelve el id creado.
export const enviarMensajeContacto = async (mensaje) => {
  const docRef = await addDoc(collection(db, "messages"), {
    ...mensaje,
    createdAt: new Date(),
  });
  return docRef.id;
};
