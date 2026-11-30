package com.dulcecacao.chocolate.controller;

import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {
 @ExceptionHandler(MethodArgumentNotValidException.class)
 public ResponseEntity<?> validacion(MethodArgumentNotValidException ex){return ResponseEntity.badRequest().body(Map.of("mensaje","Revisa los datos enviados. Verifica teléfono, dirección, productos y cantidades."));}
 @ExceptionHandler(ResponseStatusException.class)
 public ResponseEntity<?> estado(ResponseStatusException ex){return ResponseEntity.status(ex.getStatusCode()).body(Map.of("mensaje",ex.getReason()==null?"No se pudo procesar la solicitud.":ex.getReason()));}
}
