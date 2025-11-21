import React, { useState, useEffect } from 'react';
import ProductosComponent from './ProductosComponent';
import './styles.css';

// Hook: useProducts
const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error cargando productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (id, cantidad) => {
    const response = await fetch(`http://localhost:3000/api/products/${id}/stock`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cantidad })
    });
    return response.json();
  };

  return { products, loading, fetchProducts, updateStock };
};

// Hook: useApiData
const useApiData = () => {
  const [tipoCambio, setTipoCambio] = useState(null);

  const consultarDNI = async (dni) => {
    const response = await fetch(`http://localhost:3000/api/reniec/${dni}`);
    if (!response.ok) throw new Error('Error consultando DNI');
    return response.json();
  };

  const consultarRUC = async (ruc) => {
    const response = await fetch(`http://localhost:3000/api/sunat/${ruc}`);
    if (!response.ok) throw new Error('Error consultando RUC');
    return response.json();
  };

  const obtenerTipoCambio = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/tipo-cambio');
      const data = await response.json();
      setTipoCambio(data);
      return data;
    } catch (error) {
      console.error('Error obteniendo tipo de cambio:', error);
    }
  };

  return { consultarDNI, consultarRUC, obtenerTipoCambio, tipoCambio };
};









export default function DashboardPage() {
  const { products, loading: loadingProducts, fetchProducts, updateStock } = useProducts();
  const { consultarDNI, consultarRUC, obtenerTipoCambio, tipoCambio } = useApiData();

  const [cart, setCart] = useState({});
  const [tipoComprobante, setTipoComprobante] = useState('boleta');
  const [documento, setDocumento] = useState('');
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteDireccion, setClienteDireccion] = useState('');
  const [consultandoDoc, setConsultandoDoc] = useState(false);
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    fetchProducts();
    obtenerTipoCambio();
  }, []);

  const handleAddToCart = (product, delta) => {
    setCart(prev => {
      const current = prev[product.id] || 0;
      const newValue = Math.max(0, Math.min(product.stock, current + delta));
      if (newValue === 0) {
        const { [product.id]: removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [product.id]: newValue };
    });
  };

  const handleDocumentoBlur = async () => {
    if (tipoComprobante === 'boleta' && documento.length === 8) {
      setConsultandoDoc(true);
      try {
        const data = await consultarDNI(documento);
        setClienteNombre(`${data.nombres} ${data.apellidoPaterno} ${data.apellidoMaterno}`);
      } catch (err) {
        alert('Error consultando DNI');
      } finally {
        setConsultandoDoc(false);
      }
    } else if (tipoComprobante === 'factura' && documento.length === 11) {
      setConsultandoDoc(true);
      try {
        const data = await consultarRUC(documento);
        setClienteNombre(data.razonSocial);
        setClienteDireccion(data.direccion);
      } catch (err) {
        alert('Error consultando RUC');
      } finally {
        setConsultandoDoc(false);
      }
    }
  };

  const calcularSubtotal = () => {
    return Object.entries(cart).reduce((sum, [id, qty]) => {
      const product = products.find(p => p.id === parseInt(id));
      return sum + (product?.precio || 0) * qty;
    }, 0);
  };

  const subtotal = calcularSubtotal();
  const igv = subtotal * 0.18;
  const total = subtotal + igv;
  const totalUSD = tipoCambio ? total / tipoCambio.venta : 0;

  const handleGenerarComprobante = async () => {
    if (Object.keys(cart).length === 0) {
      alert('Agrega productos al carrito');
      return;
    }
    if (!documento || !clienteNombre) {
      alert('Completa los datos del cliente');
      return;
    }

    setGenerando(true);
    try {
      const productosDetalle = Object.entries(cart).map(([id, qty]) => {
        const product = products.find(p => p.id === parseInt(id));
        return { nombre: product.nombre, cantidad: qty, precio_unitario: product.precio };
      });

      const response = await fetch('http://localhost:3000/api/boletas/generar-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente_dni: documento,
          cliente_nombre: clienteNombre,
          cliente_direccion: clienteDireccion,
          productos: productosDetalle,
          tipo_moneda: 'PEN'
        })
      });

      if (!response.ok) throw new Error('Error generando PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${tipoComprobante}-${documento}.pdf`;
      a.click();

      for (const [id, qty] of Object.entries(cart)) {
        await updateStock(id, qty);
      }

      setCart({});
      setDocumento('');
      setClienteNombre('');
      setClienteDireccion('');
      fetchProducts();
      alert('Comprobante generado exitosamente');
    } catch (err) {
      alert('Error generando comprobante');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <h2>Dashboard de Facturación</h2>

        <div className="dashboard-grid">
          <div className="products-section">
            <div className="card">
              <h3>Productos Disponibles</h3>
              {loadingProducts ? (
                <p>Cargando productos...</p>
              ) : (
                <ProductosComponent
                  products={products}
                  loadingProducts={loadingProducts}
                  cart={cart}
                  onAdd={handleAddToCart}
                />
              )}
            </div>
          </div>

          <div className="invoice-section">
            <div className="card invoice-card">
              <h3>Generar Comprobante</h3>

              <div className="form-group">
                <label>Tipo de Comprobante</label>
                <select
                  value={tipoComprobante}
                  onChange={(e) => {
                    setTipoComprobante(e.target.value);
                    setDocumento('');
                    setClienteNombre('');
                    setClienteDireccion('');
                  }}
                  className="input"
                >
                  <option value="boleta">Boleta (DNI)</option>
                  <option value="factura">Factura (RUC)</option>
                </select>
              </div>

              <div className="form-group">
                <label>{tipoComprobante === 'boleta' ? 'DNI' : 'RUC'}</label>
                <input
                  type="text"
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  onBlur={handleDocumentoBlur}
                  maxLength={tipoComprobante === 'boleta' ? 8 : 11}
                  className="input"
                />
                {consultandoDoc && <p className="help-text">Consultando...</p>}
              </div>

              <div className="form-group">
                <label>{tipoComprobante === 'boleta' ? 'Cliente' : 'Razón Social'}</label>
                <input
                  type="text"
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                  className="input"
                />
              </div>

              {tipoComprobante === 'factura' && (
                <div className="form-group">
                  <label>Dirección</label>
                  <input
                    type="text"
                    value={clienteDireccion}
                    onChange={(e) => setClienteDireccion(e.target.value)}
                    className="input"
                  />
                </div>
              )}

              <div className="totals">
                <div className="total-row">
                  <span>Subtotal:</span>
                  <span>S/ {subtotal.toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>IGV (18%):</span>
                  <span>S/ {igv.toFixed(2)}</span>
                </div>
                <div className="total-row total-main">
                  <span>Total PEN:</span>
                  <span>S/ {total.toFixed(2)}</span>
                </div>
                {tipoCambio && (
                  <>
                    <div className="total-row total-usd">
                      <span>Total USD:</span>
                      <span>$ {totalUSD.toFixed(2)}</span>
                    </div>
                    <p className="exchange-rate">T.C: S/ {tipoCambio.venta} por dólar</p>
                  </>
                )}
              </div>

              <button
                onClick={handleGenerarComprobante}
                disabled={generando || Object.keys(cart).length === 0}
                className="btn btn-primary btn-block"
              >
                {generando ? 'Generando...' : 'Generar y Descargar PDF'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}