package com.dulcecacao.chocolate.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuarios")
public class Usuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario") private Long id;
    @Column(nullable = false, length = 100) private String nombre;
    @Column(nullable = false, unique = true, length = 150) private String correo;
    @Column(name = "password_hash", nullable = false, length = 255) private String passwordHash;
    @Column(name = "fecha_registro") private LocalDateTime fechaRegistro;
    @Column(nullable = false) private Boolean activo = true;
    @Column(nullable = false, length = 20) private String rol = "CLIENTE";
    @Column(name = "debe_cambiar_password", nullable = false) private Boolean debeCambiarPassword = false;
    @PrePersist void antesDeGuardar() {
        if (fechaRegistro == null) fechaRegistro = LocalDateTime.now();
        if (activo == null) activo = true;
        if (rol == null) rol = "CLIENTE";
        if (debeCambiarPassword == null) debeCambiarPassword = false;
        correo = correo == null ? null : correo.trim().toLowerCase();
    }
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo == null ? null : correo.trim().toLowerCase(); }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public Boolean getActivo() { return activo; }
    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol = rol; }
    public Boolean getDebeCambiarPassword() { return Boolean.TRUE.equals(debeCambiarPassword); }
    public void setDebeCambiarPassword(Boolean valor) { this.debeCambiarPassword = valor; }
}
