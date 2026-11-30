package com.dulcecacao.chocolate.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity @Table(name="detalle_pedido", uniqueConstraints=@UniqueConstraint(name="uq_pedido_producto", columnNames={"id_pedido","id_producto"}))
public class DetallePedido {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="id_detalle") private Long id;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="id_pedido", nullable=false) private Pedido pedido;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="id_producto", nullable=false) private Producto producto;
 @Column(nullable=false) private Integer cantidad;
 @Column(name="precio_unitario", nullable=false, precision=10, scale=2) private BigDecimal precioUnitario;
 @Column(nullable=false, precision=10, scale=2) private BigDecimal subtotal;
 public void setPedido(Pedido v){pedido=v;} public void setProducto(Producto v){producto=v;} public void setCantidad(Integer v){cantidad=v;} public void setPrecioUnitario(BigDecimal v){precioUnitario=v;} public void setSubtotal(BigDecimal v){subtotal=v;}
 public Producto getProducto(){return producto;} public Integer getCantidad(){return cantidad;} public BigDecimal getPrecioUnitario(){return precioUnitario;} public BigDecimal getSubtotal(){return subtotal;}
}
