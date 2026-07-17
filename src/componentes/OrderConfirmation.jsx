import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { auth } from "../firebase/config";
import { obtenerOrdenPorId } from "../services/ordenesService";
import ImagenProducto from "./ImagenProducto";
import { formatearMoneda } from "../utils/moneda";
import { useAuthState } from "react-firebase-hooks/auth";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { FiCheckCircle, FiDownload, FiHome, FiTruck, FiUser, FiCalendar, FiMapPin } from "react-icons/fi";

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const [user, authLoading] = useAuthState(auth);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const generatePDF = () => {
    if (!order) return;

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.width;
    const margin = 20;
    const primaryColor = '#2A2D3E';
    const accentColor = '#8a2be2'; 
    const lightBg = '#F8F9FE';

    // Header
    pdf.setFillColor(42, 45, 62);
    pdf.rect(0, 0, pageWidth, 80, 'F');
    
    // Logo y título
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('NEOVAPE', margin, 45);
    
    // Detalles de la orden
    pdf.setFontSize(12);
    pdf.setTextColor(200, 200, 200);
    pdf.text(`ORDEN #${order.id}`, pageWidth - margin, 40, { align: 'right' });
    pdf.text(order.date.toDate().toLocaleDateString('es-AR'), pageWidth - margin, 50, { align: 'right' });

    // Sección del cliente
    const customerY = 90;
    pdf.setFontSize(14);
    pdf.setTextColor(accentColor);
    pdf.setFont('helvetica', 'bold');
    pdf.text('INFORMACIÓN DEL CLIENTE', margin, customerY);

    // Tarjeta de información
    pdf.setFillColor(lightBg);
    pdf.roundedRect(margin, customerY + 5, pageWidth - margin * 2, 50, 3, 3, 'F');
    
    pdf.setFontSize(10);
    pdf.setTextColor(primaryColor);
    pdf.text(`Nombre: ${order.buyer.name}`, margin + 10, customerY + 15);
    pdf.text(`Email: ${order.buyer.email}`, margin + 10, customerY + 25);
    pdf.text(`Dirección: ${order.buyer.address.street} ${order.buyer.address.number}`, margin + 10, customerY + 35);
    pdf.text(`${order.buyer.address.city}, ${order.buyer.address.province}`, margin + 10, customerY + 45);

    // Tabla de productos
    const tableColumns = [
      { header: 'Producto', dataKey: 'product' },
      { header: 'Cantidad', dataKey: 'quantity' },
      { header: 'P. Unitario', dataKey: 'price' },
      { header: 'Total', dataKey: 'total' }
    ];

    const tableRows = order.items.map(item => ({
      product: item.title,
      quantity: item.quantity,
      price: formatearMoneda(item.price),
      total: formatearMoneda(item.price * item.quantity)
    }));

    pdf.autoTable({
      startY: customerY + 60,
      columns: tableColumns,
      body: tableRows,
      margin: { left: margin, right: margin },
      styles: {
        fontSize: 10,
        cellPadding: 3,
        textColor: primaryColor
      },
      headStyles: {
        fillColor: accentColor,
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center'
      },
      alternateRowStyles: {
        fillColor: lightBg
      },
      columnStyles: {
        quantity: { halign: 'center' },
        price: { halign: 'right' },
        total: { halign: 'right' }
      }
    });

    // Resumen de pagos
    const finalY = pdf.previousAutoTable.finalY + 15;

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(accentColor);
    pdf.text('RESUMEN DE PAGOS', margin, finalY);

    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(primaryColor);
    pdf.text('Subtotal:', pageWidth - margin - 80, finalY);
    pdf.text(formatearMoneda(order.total), pageWidth - margin, finalY, { align: 'right' });

    pdf.text('Envío:', pageWidth - margin - 80, finalY + 10);
    pdf.text(formatearMoneda(order.shippingCost), pageWidth - margin, finalY + 10, { align: 'right' });

    pdf.setFont('helvetica', 'bold');
    pdf.text('Total Final:', pageWidth - margin - 80, finalY + 20);
    pdf.text(formatearMoneda(order.finalTotal), pageWidth - margin, finalY + 20, { align: 'right' });

    // Footer
    const footerY = pdf.internal.pageSize.height - 20;
    pdf.setFillColor(accentColor);
    pdf.rect(0, footerY, pageWidth, 20, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(8);
    pdf.text('¡Gracias por elegir NeoVape! - neovape.vercel.app', margin, footerY + 12);

    // Marca de agua
    pdf.setFontSize(40);
    pdf.setTextColor(232, 232, 232);
    pdf.setGState(new pdf.GState({ opacity: 0.1 }));
    pdf.text('NEOVAPE', pageWidth/2 - 45, pdf.internal.pageSize.height/2, { angle: 45 });

    pdf.save(`NeoVape-Orden-${order.id}.pdf`);
  };

  useEffect(() => {
    if (authLoading) return;

    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const orden = await obtenerOrdenPorId(orderId);
        if (!orden) {
          setError("La orden no fue encontrada.");
          return;
        }
        if (!user || orden.uid !== user.uid) {
          setOrder(null);
          setError("No tenés acceso a esta orden.");
          return;
        }
        setOrder(orden);
      } catch (err) {
        console.error("Error al obtener la orden:", err);
        setError("Hubo un problema al cargar la información de la orden.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId, user, authLoading]);

  if (loading) return (
    <div className="loading-container">
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Cargando información de la orden...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="error-container">
      <div className="error-message">
        <i className="fas fa-exclamation-circle"></i>
        <p>{error}</p>
      </div>
    </div>
  );

  if (!order) return (
    <div className="not-found-container">
      <div className="not-found-message">
        <i className="fas fa-search"></i>
        <p>No se encontró la orden.</p>
      </div>
    </div>
  );

  return (
    <div className="order-confirmation">
      <div className="order-success-header">
        <FiCheckCircle className="success-icon" />
        <h2>¡Compra confirmada!</h2>
        <p>Número de orden: {order.id}</p>
      </div>

      <div className="order-details-container">
        <div className="order-info-grid">
          <div className="order-info-section">
            <div className="info-item">
              <FiUser className="icon" />
              <div>
                <span className="info-label">Nombre del cliente</span>
                <p className="info-value">{order.buyer.name}</p>
              </div>
            </div>
            
            <div className="info-item">
              <FiMapPin className="icon" />
              <div>
                <span className="info-label">Dirección de envío</span>
                <p className="info-value">
                  {`${order.buyer.address.street} ${order.buyer.address.number}, 
                  ${order.buyer.address.city}`}
                </p>
              </div>
            </div>
            
            <div className="info-item">
              <FiCalendar className="icon" />
              <div>
                <span className="info-label">Fecha de compra</span>
                <p className="info-value">
                  {order.date.toDate().toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="order-products-section">
            <h3><FiTruck className="icon" /> Productos comprados</h3>
            <div className="products-list">
              {order.items.map((item) => (
                <div key={item.id} className="product-item">
                  <ImagenProducto
                    src={item.picturUrl}
                    alt={item.title}
                    className="product-image"
                  />
                  <div className="product-details">
                    <h4>{item.title}</h4>
                    <div className="product-meta">
                      <span><strong>Cantidad:</strong> {item.quantity}</span>
                      <span><strong>Precio:</strong> {formatearMoneda(item.price)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="order-summary">
          <div className="summary-item">
            <span>Subtotal:</span>
            <span>{formatearMoneda(order.total)}</span>
          </div>
          <div className="summary-item">
            <span>Envío:</span>
            <span>{order.shippingCost === 0 ? 'Gratis' : formatearMoneda(order.shippingCost)}</span>
          </div>
          <div className="summary-item total">
            <span>Total final:</span>
            <span>{formatearMoneda(order.finalTotal)}</span>
          </div>
        </div>
      </div>

      <div className="action-buttons">
        <button onClick={generatePDF} className="primary-button">
          <FiDownload /> Descargar factura
        </button>
        <Link to="/" className="secondary-button">
          <FiHome /> Volver al inicio
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
