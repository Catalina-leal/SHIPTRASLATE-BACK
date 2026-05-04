import {
  addShipment,
  findShipment,
  getAllShipments,
  removeShipment,
  updateShipmentData,
} from '../models/shipmentModel.js';

export async function listShipments(req, res) {
  try {
    const shipments = await getAllShipments();
    res.json(shipments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener los envíos' });
  }
}

export async function createShipment(req, res) {
  try {
    const payload = req.body;
    if (!payload.origin || !payload.destination || !payload.client) {
      return res.status(400).json({ message: 'Origen, destino y cliente son obligatorios' });
    }

    const shipment = await addShipment(payload);
    res.status(201).json(shipment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al crear el envío' });
  }
}

export async function getShipment(req, res) {
  try {
    const shipment = await findShipment(req.params.id);
    if (!shipment) {
      return res.status(404).json({ message: 'Envío no encontrado' });
    }
    res.json(shipment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al consultar el envío' });
  }
}

export async function updateShipment(req, res) {
  try {
    const shipment = await updateShipmentData(req.params.id, req.body);
    if (!shipment) {
      return res.status(404).json({ message: 'Envío no encontrado' });
    }
    res.json(shipment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar el envío' });
  }
}

export async function deleteShipment(req, res) {
  try {
    const success = await removeShipment(req.params.id);
    if (!success) {
      return res.status(404).json({ message: 'Envío no encontrado' });
    }
    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar el envío' });
  }
}
