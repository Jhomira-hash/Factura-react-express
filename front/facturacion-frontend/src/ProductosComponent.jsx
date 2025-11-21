// ProductosComponent.jsx
import React from 'react';
import './styles.css';

const ProductCard = ({ product, onAdd, cantidad = 0 }) => {
  return (
    <div className="product-card">
      <h3>{product.nombre}</h3>
      <p className="product-description">{product.descripcion}</p>
      <p className="product-price">S/ {product.precio?.toFixed(2)}</p>
      <p className="product-stock">Stock: {product.stock}</p>

      <div className="product-controls">
        <button
          onClick={() => onAdd(product, -1)}
          disabled={cantidad === 0}
          className="btn btn-small btn-danger"
        >
          -
        </button>

        <span className="quantity">{cantidad}</span>

        <button
          onClick={() => onAdd(product, 1)}
          disabled={cantidad >= product.stock}
          className="btn btn-small btn-success"
        >
          +
        </button>
      </div>
    </div>
  );
};

const ProductosComponent = ({ products, loadingProducts, cart, onAdd }) => {
  return (
    <div className="products-section">
      <div className="card">
        <h3>Productos Disponibles</h3>

        {loadingProducts ? (
          <p>Cargando productos...</p>
        ) : (
          <div className="products-grid">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                cantidad={cart[product.id] || 0}
                onAdd={onAdd}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductosComponent;
