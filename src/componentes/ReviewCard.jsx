import React from "react";
import { FaStar, FaClock } from "react-icons/fa";

const enmascararEmail = (email) => {
  if (!email) return "Anónimo";
  const [usuario, dominio] = email.split("@");
  if (!dominio) return email;
  return `${usuario.charAt(0)}***@${dominio}`;
};

const inicialDe = (email) => (email ? email.charAt(0).toUpperCase() : "?");

const formatearFecha = (createdAt) => {
  const fecha =
    createdAt instanceof Date ? createdAt : createdAt?.toDate?.() ?? null;
  if (!fecha) return "Fecha no disponible";
  return fecha.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const ReviewCard = ({ review }) => (
  <div className="review-card">
    <div className="review-header">
      <div className="review-author-info">
        <span className="review-avatar" aria-hidden="true">
          {inicialDe(review.userEmail)}
        </span>
        <span className="review-author">
          {enmascararEmail(review.userEmail)}
        </span>
      </div>
      <span className="review-rating">
        {[...Array(5)].map((_, i) => (
          <FaStar key={i} color={i < review.rating ? "#ffc107" : "#e4e5e9"} />
        ))}
      </span>
    </div>
    <p className="review-comment">{review.comment}</p>
    <span className="review-date">
      <FaClock /> {formatearFecha(review.createdAt)}
    </span>
  </div>
);

export default ReviewCard;
