export const calcularPromedio = (ratings) => {
  if (ratings.length === 0) return null;
  const suma = ratings.reduce((total, rating) => total + rating, 0);
  return suma / ratings.length;
};
