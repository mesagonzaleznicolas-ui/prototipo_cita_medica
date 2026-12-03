CREATE TABLE IF NOT EXISTS persona (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  documento VARCHAR(30) NOT NULL UNIQUE,
  telefono VARCHAR(30),
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sede (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS profesional (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  especialidad VARCHAR(100) NOT NULL,
  sede_id INTEGER NOT NULL REFERENCES sede(id)
);

CREATE TABLE IF NOT EXISTS estado_cita (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS cita (
  id SERIAL PRIMARY KEY,
  persona_id INTEGER NOT NULL REFERENCES persona(id),
  profesional_id INTEGER NOT NULL REFERENCES profesional(id),
  sede_id INTEGER NOT NULL REFERENCES sede(id),
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  estado_id INTEGER NOT NULL REFERENCES estado_cita(id),
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (profesional_id, fecha, hora)
);

CREATE TABLE IF NOT EXISTS evento_acceso (
  id SERIAL PRIMARY KEY,
  accion VARCHAR(120) NOT NULL,
  detalle TEXT,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO sede(nombre) VALUES ('Sede Principal'), ('Sede Norte')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO estado_cita(nombre)
VALUES ('Programada'), ('Confirmada'), ('No asistió'), ('Cancelada')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO profesional(nombre, especialidad, sede_id)
SELECT 'Dra. Laura Gómez', 'Medicina general', s.id
FROM sede s WHERE s.nombre = 'Sede Principal'
AND NOT EXISTS (SELECT 1 FROM profesional WHERE nombre = 'Dra. Laura Gómez');

INSERT INTO profesional(nombre, especialidad, sede_id)
SELECT 'Dr. Andrés Ruiz', 'Medicina general', s.id
FROM sede s WHERE s.nombre = 'Sede Norte'
AND NOT EXISTS (SELECT 1 FROM profesional WHERE nombre = 'Dr. Andrés Ruiz');
