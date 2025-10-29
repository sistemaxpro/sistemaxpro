-- Vista de monitoreo de estados
CREATE VIEW vw_estado AS SELECT estado_electronico, COUNT(*) FROM factura_ventas GROUP BY estado_electronico;
