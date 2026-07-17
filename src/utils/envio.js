export const ENVIO_GRATIS_DESDE = 50000;
export const TASA_ENVIO = 0.15;

export const calcularEnvio = (subtotal) =>
  subtotal >= ENVIO_GRATIS_DESDE ? 0 : subtotal * TASA_ENVIO;

export const calcularTotalFinal = (subtotal) => subtotal + calcularEnvio(subtotal);
