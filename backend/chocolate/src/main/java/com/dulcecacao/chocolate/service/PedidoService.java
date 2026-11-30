package com.dulcecacao.chocolate.service;

import com.dulcecacao.chocolate.dto.CrearPedidoRequest;
import com.dulcecacao.chocolate.dto.PedidoResponse;
import com.dulcecacao.chocolate.entity.*;
import com.dulcecacao.chocolate.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.*;
import java.util.*;

@Service
public class PedidoService {
 private final UsuarioRepository usuarios; private final ProductoRepository productos; private final PedidoRepository pedidos;
 public PedidoService(UsuarioRepository u, ProductoRepository p, PedidoRepository pe){usuarios=u; productos=p; pedidos=pe;}
 @Transactional public PedidoResponse crear(Long usuarioId, CrearPedidoRequest req){
  Usuario usuario=usuarios.findById(usuarioId).filter(u->Boolean.TRUE.equals(u.getActivo())).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"La sesión no es válida."));
  Pedido pedido=new Pedido(); pedido.setUsuario(usuario); pedido.setTelefono(req.telefono().trim()); pedido.setDireccion(req.direccion().trim());
  BigDecimal total=BigDecimal.ZERO; Set<String> nombres=new HashSet<>();
  for(var item:req.productos()){
   String clave=item.nombre().trim().toLowerCase(Locale.ROOT); if(!nombres.add(clave)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"No repitas el mismo producto en el pedido.");
   Producto producto=productos.findByNombreIgnoreCaseAndDisponibleTrue(item.nombre().trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Uno de los productos ya no está disponible: "+item.nombre()));
   if(producto.getPrecio()==null || producto.getPrecio().compareTo(BigDecimal.ZERO)<=0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"El producto aún no tiene un precio válido: "+producto.getNombre());
   BigDecimal subtotal=producto.getPrecio().multiply(BigDecimal.valueOf(item.cantidad())).setScale(2,RoundingMode.HALF_UP); total=total.add(subtotal);
   DetallePedido detalle=new DetallePedido(); detalle.setProducto(producto); detalle.setCantidad(item.cantidad()); detalle.setPrecioUnitario(producto.getPrecio()); detalle.setSubtotal(subtotal); pedido.agregarDetalle(detalle);
  }
  pedido.setTotal(total); Pedido guardado=pedidos.save(pedido);
  return new PedidoResponse(guardado.getId(),guardado.getFechaPedido(),guardado.getTotal(),guardado.getEstado(),"Pedido registrado correctamente.");
 }
}
