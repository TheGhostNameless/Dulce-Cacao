package com.dulcecacao.chocolate.config;

import com.dulcecacao.chocolate.entity.Usuario;
import com.dulcecacao.chocolate.repository.UsuarioRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInitializer {
 @Bean ApplicationRunner crearAdminPrincipal(UsuarioRepository usuarios, PasswordEncoder encoder){
  return args -> {
   if(usuarios.findByNombreIgnoreCaseAndRol("Admin","ADMIN").isEmpty()){
    Usuario admin=new Usuario(); admin.setNombre("Admin"); admin.setCorreo("admin@dulcecacao.local");
    admin.setPasswordHash(encoder.encode("DesmostracionPagina")); admin.setRol("ADMIN"); usuarios.save(admin);
   }
  };
 }
}
