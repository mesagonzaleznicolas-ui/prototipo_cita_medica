-- Datos de demostración adicionales (todos ficticios).
INSERT INTO persona(nombre, documento, telefono)
VALUES ('María Ejemplo', 'DEMO-1001', '3000000000')
ON CONFLICT (documento) DO NOTHING;
