import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { obtenerProductoPorId } from "../services/productosService";
import { obtenerRatingsDeProducto } from "../services/resenasService";
import { Shield, Truck, Package, Award, ThumbsUp, Star } from "lucide-react";
import { useCart } from "../context/CartContext";
import ImagenProducto from "./ImagenProducto";
import { formatearMoneda } from "../utils/moneda";
import { calcularPromedio } from "../utils/rating";
import ProductReviews from "./ProductReviews";
import { toast } from "react-hot-toast";
import DOMPurify from "dompurify";

const ItemDetailContainer = () => {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [error, setError] = useState(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [ratings, setRatings] = useState([]);
  const [ratingsLoading, setRatingsLoading] = useState(true);

  const { itemId } = useParams();
  const { addToCart, isInCart, cartItems, operationLoading } = useCart();

  const validarDatosProducto = (datos) => {
    return (
      datos &&
      typeof datos.title === "string" &&
      typeof datos.price === "number" &&
      typeof datos.stock === "number" &&
      datos.picturUrl &&
      datos.picturUrl.startsWith("https://")
    );
  };

  useEffect(() => {
    const obtenerItem = async () => {
      setLoading(true);
      try {
        if (!itemId || !/^[a-zA-Z0-9]+$/.test(itemId)) {
          throw new Error("ID de producto inválido");
        }
        const datosProducto = await obtenerProductoPorId(itemId);
        if (datosProducto) {
          if (validarDatosProducto(datosProducto)) {
            setItem(datosProducto);
          } else {
            throw new Error("Datos del producto inválidos");
          }
        } else {
          throw new Error("Producto no encontrado");
        }
      } catch (err) {
        setError(err.message || "Error al cargar el producto");
        toast.error(err.message || "Error al cargar el producto");
      } finally {
        setLoading(false);
      }
    };
    obtenerItem();
  }, [itemId]);

  useEffect(() => {
    let cancelado = false;
    const cargarRatings = async () => {
      setRatingsLoading(true);
      try {
        const datos = await obtenerRatingsDeProducto(itemId);
        if (!cancelado) setRatings(datos);
      } catch (err) {
        console.error("Error al obtener las valoraciones:", err);
      } finally {
        if (!cancelado) setRatingsLoading(false);
      }
    };
    cargarRatings();
    return () => {
      cancelado = true;
    };
  }, [itemId]);

  // Se pasa a ProductReviews: al publicar una reseña, el promedio de arriba
  // se actualiza sin volver a consultar Firestore (misma reseña, ya insertada
  // ahí de forma optimista).
  const handleResenaCreada = (rating) => {
    setRatings((prev) => [...prev, Number(rating)]);
  };

  const getAvailableStock = () => {
    if (!item) return 0;
    const cartItem = cartItems.find((i) => i.id === item.id);
    const cartQuantity = cartItem ? cartItem.quantity : 0;
    return Math.max(0, item.stock - cartQuantity);
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    const availableStock = getAvailableStock();
    if (value > 0 && value <= availableStock) {
      setSelectedQuantity(value);
    }
  };

  const handleAddToCart = async () => {
    const availableStock = getAvailableStock(); // Obtiene el stock disponible
    if (selectedQuantity > availableStock) {
      toast.error(`Solo hay ${availableStock} unidades disponibles`);
      return;
    }

    if (isInCart(item.id)) {
      toast.error("Este producto ya está en el carrito.");
      return;
    }

    setAddingToCart(true);
    try {
      await addToCart(
        {
          id: item.id,
          title: item.title,
          price: item.price,
          picturUrl: item.picturUrl,
          stock: item.stock,
        },
        selectedQuantity
      );
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Cargando producto...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!item) return <div className="not-found">Producto no encontrado</div>;

  const availableStock = getAvailableStock();
  const promedio = ratingsLoading ? null : calcularPromedio(ratings);

  return (
    <div className="item-detail-container">
      <div className="item-detail">
        <div className="item-detail-image">
          <div className="image-container">
            <ImagenProducto
              src={DOMPurify.sanitize(item.picturUrl)}
              alt={DOMPurify.sanitize(item.title)}
            />
            {availableStock < 5 && availableStock > 0 && (
              <span className="stock-badge">
                ¡Últimas {availableStock} unidades!
              </span>
            )}
          </div>
          <div className="item-guarantees mt-4">
            <div className="guarantee-item">
              <Award className="text-purple-600" size={20} />
              <span>Garantía</span>
            </div>
            <div className="guarantee-item">
              <Shield className="text-purple-600" size={20} />
              <span>Compra Protegida</span>
            </div>
            <div className="guarantee-item">
              <Truck className="text-purple-600" size={20} />
              <span>Envío Gratis</span>
            </div>
          </div>
        </div>

        <div className="item-detail-info">
          <div className="seller-info">
            <ThumbsUp className="text-purple-600" size={16} />
            <span>Vendedor con excelente reputación</span>
          </div>
          <h2>{DOMPurify.sanitize(item.title)}</h2>
          <div className="rating">
            {ratingsLoading ? (
              <span className="rating-cargando">Cargando valoraciones…</span>
            ) : promedio === null ? (
              <span className="rating-vacio">Sin reseñas aún</span>
            ) : (
              <>
                {[...Array(5)].map((_, index) => (
                  <Star
                    key={index}
                    className="text-yellow-400 inline"
                    size={16}
                    fill={index < Math.round(promedio) ? "#facc15" : "none"}
                  />
                ))}
                <span className="ml-2 rating-promedio">
                  {promedio.toLocaleString("es-AR", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </span>
                <span className="ml-2 text-gray-400">
                  ({ratings.length}{" "}
                  {ratings.length === 1 ? "reseña" : "reseñas"})
                </span>
              </>
            )}
          </div>
          <div className="price-container">
            <p className="previous-price">{formatearMoneda(item.price / 0.80)}</p>
            <div className="current-price">
              <span className="price">{formatearMoneda(item.price)}</span>
              <span className="discount">20% OFF</span>
            </div>
            <div className="payment-options">
              <p className="installments">
                en 6x {formatearMoneda(item.price / 6)} sin interés
              </p>
              <p className="installments">
                en 3x {formatearMoneda(item.price / 3)} sin interés
              </p>
              <p style={{ color: "#00a650" }} className="transfer-price">
                con transferencia
                <span
                  style={{ color: "white", marginLeft: "5px" }}
                  className="transfer-discount"
                >
                  10% OFF
                </span>
                <br />
                <span style={{ color: "red" }}>
                  {formatearMoneda(item.price * 0.90)}
                </span>
              </p>
            </div>
          </div>

          <div className="product-features">
            <h3>Características principales</h3>
            <div className="features-list">
              <div className="feature-item">
                <Package className="text-purple-600" size={20} />
                <span>{`Nuevo - ${availableStock} unidades disponibles`}</span>
              </div>
              {item.features?.map((feature, index) => (
                <div key={index} className="feature-item">
                  <span>{DOMPurify.sanitize(feature)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="purchase-section">
            <div className="quantity-selector">
              <label htmlFor="quantity" className="quantity">
                Cantidad:
              </label>
              <select
                id="quantity"
                value={selectedQuantity}
                onChange={handleQuantityChange}
                className="quantity-select"
                disabled={availableStock === 0 || addingToCart || operationLoading}
              >
                {Array.from({ length: availableStock }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <span className="available-stock">
                ({availableStock} disponibles)
              </span>
            </div>
            <button
              className="item-cart-button"
              disabled={availableStock === 0 || addingToCart || operationLoading}
              onClick={handleAddToCart}
            >
              {availableStock === 0 ? (
                "Sin Stock"
              ) : addingToCart || operationLoading ? (
                <div className="spinner-border spinner-border-sm" role="status">
                  <span className="visually-hidden">Agregando...</span>
                </div>
              ) : isInCart(item.id) ? (
                "Agregar más al carrito"
              ) : (
                "Agregar al carrito"
              )}
            </button>
          </div>

          <div className="description-section">
            <h3 style={{ color: "#8a2be2" }} className="h3-description">
              Descripción
            </h3>
            <p className="description">
              {DOMPurify.sanitize(item.description)}
            </p>
          </div>
        </div>
      </div>
      {item && (
        <ProductReviews
          productId={item.id}
          onResenaCreada={handleResenaCreada}
        />
      )}
    </div>
  );
};

export default ItemDetailContainer;