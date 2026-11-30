package com.dulcecacao.chocolate.repository;

import com.dulcecacao.chocolate.entity.Pedido;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    // Carga usuario, detalles y productos en una sola consulta (open-in-view está desactivado).
    @EntityGraph(attributePaths = {"usuario", "detalles", "detalles.producto"})
    @Query("select p from Pedido p order by p.fechaPedido desc, p.id desc")
    List<Pedido> findAllConDetalle();

    @EntityGraph(attributePaths = {"usuario", "detalles", "detalles.producto"})
    @Query("select p from Pedido p where p.id = :id")
    Optional<Pedido> findByIdConDetalle(@Param("id") Long id);

    // [idUsuario, cantidadDePedidos]
    @Query("select p.usuario.id, count(p) from Pedido p group by p.usuario.id")
    List<Object[]> contarPorUsuario();
}
