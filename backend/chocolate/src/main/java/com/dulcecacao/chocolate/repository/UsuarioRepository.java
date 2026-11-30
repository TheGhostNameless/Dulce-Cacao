package com.dulcecacao.chocolate.repository;

import com.dulcecacao.chocolate.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByCorreoIgnoreCase(String correo);
    Optional<Usuario> findByNombreIgnoreCaseAndRol(String nombre, String rol);
    boolean existsByCorreoIgnoreCase(String correo);
}
