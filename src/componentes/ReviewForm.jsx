import React from "react";

const LIMITE_COMENTARIO = 500;

const ReviewForm = ({ newReview, onChange, onSubmit }) => (
  <form onSubmit={onSubmit} className="review-form">
    <h4>Deja tu reseña</h4>
    <div className="rating-select">
      <label>Calificación:</label>
      <select
        value={newReview.rating}
        onChange={(e) => onChange({ ...newReview, rating: parseInt(e.target.value) })}
      >
        {[5, 4, 3, 2, 1].map((num) => (
          <option key={num} value={num}>
            {num} estrellas
          </option>
        ))}
      </select>
    </div>
    <textarea
      value={newReview.comment}
      onChange={(e) => onChange({ ...newReview, comment: e.target.value })}
      placeholder="Escribe tu reseña aquí"
      maxLength={LIMITE_COMENTARIO}
      required
    />
    <span className="review-charcount">
      {newReview.comment.length}/{LIMITE_COMENTARIO}
    </span>
    <button type="submit" className="submit-review-button">
      Enviar reseña
    </button>
  </form>
);

export default ReviewForm;
