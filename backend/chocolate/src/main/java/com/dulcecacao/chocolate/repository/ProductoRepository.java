package com.dulcecacao.chocolate.repository;

import com.dulcecacao.chocolate.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    java.util.Optional<Producto> findByNombreIgnoreCaseAndDisponibleTrue(String nombre);
    List<Producto> findByDisponibleTrueOrderByIdAsc();
    List<Producto> findByDisponibleTrueAndCategoriaIgnoreCaseOrderByIdAsc(String categoria);
}
