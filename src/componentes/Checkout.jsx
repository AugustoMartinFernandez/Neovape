import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { formatearMoneda } from "../utils/moneda";
import {
  calcularEnvio,
  calcularTotalFinal,
  ENVIO_GRATIS_DESDE,
} from "../utils/envio";
import { auth } from "../firebase/config";
import { crearOrdenConStock } from "../services/ordenesService";
import { useAuthState } from "react-firebase-hooks/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaShoppingCart } from "react-icons/fa";

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const cartTotal = getCartTotal();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    street: "",
    number: "",
    city: "",
    province: "",
    postalCode: "",
    description: "",
  });
  const [isFormValid, setIsFormValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [segundos, setSegundos] = useState(5);
  // Se pone en true justo antes de vaciar el carrito al comprar bien, para que
  // el aviso de "carrito vacío" NO aparezca en ese instante previo a navegar.
  const [ordenCreada, setOrdenCreada] = useState(false);

  useEffect(() => {
    const requiredFields = [
      "name",
      "email",
      "phone",
      "street",
      "number",
      "city",
      "province",
      "postalCode",
    ];
    const isValid = requiredFields.every(
      (field) => formData[field].trim() !== ""
    );
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;
    const postalCodeRegex = /^\d{4}$/;
    const isEmailValid = emailRegex.test(formData.email);
    const isPhoneValid = phoneRegex.test(formData.phone);
    const isPostalCodeValid = postalCodeRegex.test(formData.postalCode);
    setIsFormValid(
      isValid && isEmailValid && isPhoneValid && isPostalCodeValid
    );
  }, [formData]);

  // Cuenta regresiva cuando el carrito queda vacío (y no fue por comprar bien).
  useEffect(() => {
    if (cartItems.length > 0 || ordenCreada) return;

    const intervalo = setInterval(() => {
      setSegundos((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(intervalo);
  }, [cartItems.length, ordenCreada]);

  // Al llegar a 0, redirige al catálogo.
  useEffect(() => {
    if (cartItems.length === 0 && !ordenCreada && segundos <= 0) {
      navigate("/products");
    }
  }, [segundos, cartItems.length, ordenCreada, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validateField = (name, value) => {
    switch (name) {
      case "email":
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return "Ingrese un email válido";
        }
        break;
      case "phone":
        if (!/^\d{10}$/.test(value)) {
          return "El teléfono debe tener 10 dígitos";
        }
        break;
      case "postalCode":
        if (!/^\d{4}$/.test(value)) {
          return "El código postal debe tener 4 dígitos";
        }
        break;
      default:
        if (!value.trim()) {
          return "Este campo es requerido";
        }
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) {
      toast.error("Por favor, complete todos los campos correctamente");
      return;
    }
    if (cartItems.length === 0) {
      toast.error("El carrito está vacío");
      return;
    }
    if (!user) {
      toast.error("Debés iniciar sesión para completar la compra");
      return;
    }
    setIsSubmitting(true);
    setLoading(true);
    try {
      const order = {
        uid: user.uid,
        buyer: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: {
            street: formData.street,
            number: formData.number,
            city: formData.city,
            province: formData.province,
            postalCode: formData.postalCode,
            description: formData.description || "Sin descripción adicional",
          },
        },
        items: cartItems.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          picturUrl: item.picturUrl,
        })),
        total: cartTotal,
        shippingCost: calcularEnvio(cartTotal),
        finalTotal: calcularTotalFinal(cartTotal),
        date: new Date(),
        status: "generada",
      };

      const orderId = await crearOrdenConStock(order, cartItems);

      setOrdenCreada(true);
      clearCart();
      toast.success("¡Orden creada exitosamente!");
      navigate(`/order-confirmation/${orderId}`);
    } catch (error) {
      console.error("Error al crear la orden:", error);
      if (error.name === "StockInsuficiente") {
        toast.error(error.message);
      } else {
        toast.error("Error al procesar la orden");
      }
    } finally {
      setIsSubmitting(false);
      setLoading(false);
    }
  };

  // Carrito vacío (entró así o lo vació desde el drawer): aviso + cuenta regresiva.
  // No aplica si acaba de comprar bien (ordenCreada), para no mostrarlo al navegar.
  if (cartItems.length === 0 && !ordenCreada) {
    return (
      <div className="checkout-vacio-container">
        <div className="carrito-vacio-checkout">
          <FaShoppingCart className="carrito-vacio-icono" />
          <h2>Tu carrito está vacío</h2>
          <p>No hay productos para comprar.</p>
          <p className="carrito-vacio-contador">
            Volviendo a Productos en <strong>{segundos}</strong> segundos...
          </p>
          <button
            className="submit-button"
            onClick={() => navigate("/products")}
          >
            Ir a Productos ahora
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="order-summary">
        <span className="order-status">Orden en proceso</span>
        <h3>Resumen de la compra</h3>
        {cartItems.map((item) => (
          <div key={item.id} className="order-item">
            <span>{item.title}</span>
            <span>Cantidad: {item.quantity}</span>
            <span>{formatearMoneda(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="order-total">
          <span>Subtotal</span>
          <span>{formatearMoneda(cartTotal)}</span>
        </div>
        <div className="order-total">
          <span>Envío</span>
          <span>
            {cartTotal >= ENVIO_GRATIS_DESDE
              ? "Gratis"
              : formatearMoneda(calcularEnvio(cartTotal))}
          </span>
        </div>
        <div className="order-total">
          <span>Total a pagar</span>
          <span>
            {formatearMoneda(calcularTotalFinal(cartTotal))}
          </span>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="checkout-form">
        <div className="form-section">
          <h4 style={{ color: "#8a2be2", textAlign: "center" }}>
            Información Personal
          </h4>
          <div className="form-group form-group-full">
            <label htmlFor="name">Nombre completo </label>
            <input
              type="text"
              id="name"
              name="name"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Juan Pérez"
              required
            />
            {formData.name && validateField("name", formData.name) && (
              <span className="error-message">
                {validateField("name", formData.name)}
              </span>
            )}
          </div>
          <div className="form-group form-group-full">
            <label htmlFor="email">Email </label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="ejemplo@correo.com"
              required
            />
            {formData.email && validateField("email", formData.email) && (
              <span className="error-message">
                {validateField("email", formData.email)}
              </span>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="phone">Teléfono </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              autoComplete="tel"
              inputMode="numeric"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Ej: 3865551234"
              required
            />
            {formData.phone && validateField("phone", formData.phone) && (
              <span className="error-message">
                {validateField("phone", formData.phone)}
              </span>
            )}
          </div>
        </div>
        <div className="form-section">
          <h4>Dirección de Envío</h4>
          <div className="form-group">
            <label htmlFor="province">Provincia </label>
            <input
              type="text"
              id="province"
              name="province"
              autoComplete="address-level1"
              value={formData.province}
              onChange={handleChange}
              placeholder="Buenos Aires"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="city">Ciudad </label>
            <input
              type="text"
              id="city"
              name="city"
              autoComplete="address-level2"
              value={formData.city}
              onChange={handleChange}
              placeholder="Mar del Plata"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="street">Calle </label>
            <input
              type="text"
              id="street"
              name="street"
              autoComplete="address-line1"
              value={formData.street}
              onChange={handleChange}
              placeholder="Av. Siempreviva"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="number">Número </label>
            <input
              type="text"
              inputMode="numeric"
              id="number"
              name="number"
              value={formData.number}
              onChange={handleChange}
              placeholder="742"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="postalCode">Código Postal </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{4}"
              id="postalCode"
              name="postalCode"
              autoComplete="postal-code"
              value={formData.postalCode}
              onChange={handleChange}
              placeholder="7600"
              required
            />
            {formData.postalCode &&
              validateField("postalCode", formData.postalCode) && (
                <span className="error-message">
                  {validateField("postalCode", formData.postalCode)}
                </span>
              )}
          </div>
          <div className="form-group form-group-full">
            <label htmlFor="description">
              Descripción adicional (opcional)
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Entre calles, referencias, piso, departamento..."
              rows="3"
            />
          </div>
        </div>
        <button
          type="submit"
          className="submit-button"
          disabled={!isFormValid || isSubmitting || loading}
        >
          {loading ? (
            <div className="loading-spinner-small">
              <div className="spinner"></div>
              <span>Procesando...</span>
            </div>
          ) : (
            "Confirmar Compra"
          )}
        </button>
      </form>
    </div>
  );
};

export default Checkout;

