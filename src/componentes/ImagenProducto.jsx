import React from "react";

const ImagenProducto = ({ src, alt, ...props }) => (
  <img
    src={src}
    alt={alt}
    onError={(e) => {
      e.target.onerror = null; // evita el bucle si el placeholder tambien fallara
      e.target.src = "/images/placeholder.svg";
    }}
    {...props}
  />
);

export default ImagenProducto;
