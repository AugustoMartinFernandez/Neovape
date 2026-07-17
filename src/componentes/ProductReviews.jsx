import React, { useState, useEffect } from "react";
import { auth } from "../firebase/config";
import {
  obtenerResenasDeProducto,
  crearResena,
} from "../services/resenasService";
import { useAuthState } from "react-firebase-hooks/auth";
import { toast } from "react-hot-toast";
import { FaRegCommentDots } from "react-icons/fa";
import ReviewCard from "./ReviewCard";
import ReviewForm from "./ReviewForm";

const ProductReviews = ({ productId, onResenaCreada = () => {} }) => {
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let cancelado = false;

    const fetchReviews = async () => {
      setLoading(true);
      setError(null);
      try {
        const resenas = await obtenerResenasDeProducto(productId);
        if (!cancelado) {
          setReviews(resenas);
        }
      } catch (error) {
        console.error("Error al obtener las reseñas:", error);
        if (!cancelado) {
          setError("No se pudieron cargar las reseñas. Intentá de nuevo.");
        }
      } finally {
        if (!cancelado) setLoading(false);
      }
    };

    fetchReviews();

    return () => {
      cancelado = true;
    };
  }, [productId, recarga]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Debes iniciar sesión para dejar una reseña");
      return;
    }
    try {
      const datosResena = {
        productId,
        userId: user.uid,
        userEmail: user.email,
        rating: newReview.rating,
        comment: newReview.comment,
      };
      const id = await crearResena(datosResena);
      setReviews((prev) => [
        { id, ...datosResena, createdAt: new Date() },
        ...prev,
      ]);
      setNewReview({ rating: 5, comment: "" });
      onResenaCreada(datosResena.rating);
      toast.success("¡Gracias por tu reseña!");
    } catch (error) {
      console.error("Error al enviar la reseña:", error);
      toast.error(
        "Hubo un error al enviar tu reseña. Por favor, inténtalo de nuevo."
      );
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Cargando reseñas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-reviews">
      <h3 style={{ color: "#8a2be2" }}>Reseñas del producto</h3>

      {error ? (
        <div className="reviews-error">
          <p>{error}</p>
          <button
            type="button"
            className="submit-review-button"
            onClick={() => setRecarga((n) => n + 1)}
          >
            Reintentar
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="no-reviews">
          <FaRegCommentDots className="no-reviews-icon" />
          <h4>Aún no hay reseñas para este producto</h4>
          <p>¡Sé el primero en opinar!</p>
        </div>
      ) : (
        reviews.map((review) => <ReviewCard key={review.id} review={review} />)
      )}

      {user ? (
        <ReviewForm
          newReview={newReview}
          onChange={setNewReview}
          onSubmit={handleSubmitReview}
        />
      ) : (
        <p style={{ color: "#8a2be2" }} className="login-prompt">
          Inicia sesión para dejar una reseña
        </p>
      )}
    </div>
  );
};

export default ProductReviews;
