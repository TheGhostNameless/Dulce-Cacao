package com.dulcecacao.chocolate.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name="pedidos")
public class Pedido {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="id_pedido") private Long id;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="id_usuario", nullable=false) private Usuario usuario;
 @Column(name="fecha_pedido") private LocalDateTime fechaPedido;
 @Column(nullable=false, precision=10, scale=2) private BigDecimal total;
 @Column(nullable=false, length=20) private String estado="PENDIENTE";
 @Column(length=30) private String telefono;
 @Column(length=250) private String direccion;
 @OneToMany(mappedBy="pedido", cascade=CascadeType.ALL, orphanRemoval=true) private List<DetallePedido> detalles=new ArrayList<>();
 @PrePersist void antesGuardar(){ if(fechaPedido==null) fechaPedido=LocalDateTime.now(); if(estado==null) estado="PENDIENTE"; }
 public void setUsuario(Usuario v){usuario=v;} public void setTotal(BigDecimal v){total=v;} public void setTelefono(String v){telefono=v;} public void setDireccion(String v){direccion=v;}
 public void agregarDetalle(DetallePedido d){detalles.add(d); d.setPedido(this);} public Long getId(){return id;} public LocalDateTime getFechaPedido(){return fechaPedido;} public BigDecimal getTotal(){return total;} public String getEstado(){return estado;}
 public Usuario getUsuario(){return usuario;} public String getTelefono(){return telefono;} public String getDireccion(){return direccion;} public List<DetallePedido> getDetalles(){return detalles;} public void setEstado(String v){estado=v;}
}
