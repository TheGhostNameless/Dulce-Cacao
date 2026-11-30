package com.dulcecacao.chocolate.controller;

import com.dulcecacao.chocolate.dto.ProductoResponse;
import com.dulcecacao.chocolate.repository.ProductoRepository;
import org.springframework.web.bind.annotation.*;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {
    private final ProductoRepository productos;

    public ProductoController(ProductoRepository productos) {
        this.productos = productos;
    }

    @GetMapping
    public List<ProductoResponse> listar(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false, name = "q") String busqueda) {
        var resultado = (categoria == null || categoria.isBlank())
                ? productos.findByDisponibleTrueOrderByIdAsc()
                : productos.findByDisponibleTrueAndCategoriaIgnoreCaseOrderByIdAsc(categoria.trim());

        if (busqueda != null && !busqueda.isBlank()) {
            String termino = normalizar(busqueda);
            resultado = resultado.stream()
                    .filter(p -> normalizar(p.getNombre()).contains(termino))
                    .toList();
        }
        return resultado.stream().map(ProductoResponse::desde).toList();
    }

    private String normalizar(String texto) {
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
    }
}
