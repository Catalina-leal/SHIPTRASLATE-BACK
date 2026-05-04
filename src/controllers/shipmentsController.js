import {
  addShipment,
  findShipment,
  getAllShipments,
  removeShipment,
  updateShipmentData,
} from '../models/shipmentModel.js';

function parseEdiField(text, segment, qualifierPattern) {
  const regex = new RegExp(`${segment}\\+(?:${qualifierPattern})\\+([^'\\r\\n]*)`, 'i');
  const match = text.match(regex);
  if (!match) return null;

  const field = match[1] || '';
  const parts = field.split(/[:+]/).filter(Boolean);
  const value = parts.length ? parts[parts.length - 1] : field;
  return value.replace(/\+/g, ' ').trim();
}

function extractSegmentValue(segment, content) {
  const regex = new RegExp(`${segment}\\+([^'\\r\\n]*)`, 'i');
  const match = content.match(regex);
  return match ? match[1] : null;
}

function parseEdiContent(content, fileName) {
  const normalizedContent = content.replace(/\r/g, '');
  
  // Información básica
  const origin = parseEdiField(normalizedContent, 'LOC', '9');
  const destination = parseEdiField(normalizedContent, 'LOC', '11');
  const client =
    parseEdiField(normalizedContent, 'NAD', 'N1|CN') ||
    fileName;
  const weightMatch = normalizedContent.match(/MEA\+AAE\+G\+KGM:([0-9]+(?:\.[0-9]+)?)/i);
  const weight = weightMatch ? Number(weightMatch[1]) : 0;

  // Información detallada del EDI ONE
  const naviera = extractSegmentValue('UNB\\+UNOC:3\\+([^\\+]+)', normalizedContent) || 'ONEY';
  const blMatch = normalizedContent.match(/BGM\+707\+([^'\\+]+)/i);
  const bl = blMatch ? blMatch[1] : null;
  
  const dtmMatch = normalizedContent.match(/DTM\+182:([^'\\+:]+)/i);
  const fechaEmision = dtmMatch ? dtmMatch[1] : null;
  
  const puertoInicio = parseEdiField(normalizedContent, 'LOC', '88');
  const puertoEmbarque = parseEdiField(normalizedContent, 'LOC', '76');
  const puertoDescarga = parseEdiField(normalizedContent, 'LOC', '170');
  const destinoFinal = parseEdiField(normalizedContent, 'LOC', '7');
  
  const todMatch = normalizedContent.match(/TOD\+5\+([^'\\+]+)/i);
  const prepaidCollect = todMatch ? todMatch[1] : null;
  
  const rffMatch = normalizedContent.match(/RFF\+CTC:([^'\\+]+)/i);
  const contrato = rffMatch ? rffMatch[1] : null;

  // Información de TDT (viajes)
  const tdt20Match = normalizedContent.match(/TDT\+20\+([^\\+]+)\+\+\+([^\\+]+)\+\+\+([^']+)/i);
  const primerViaje = tdt20Match ? tdt20Match[1] : null;
  let primeraNaveLloyd = null;
  let primeraNaveName = null;
  
  if (tdt20Match && tdt20Match[3]) {
    const naveParts = tdt20Match[3].split(':::');
    if (naveParts.length >= 2) {
      primeraNaveLloyd = naveParts[0];
      primeraNaveName = naveParts[1] ? naveParts[1].split(':')[0] : null;
    }
  }

  const tdt30Match = normalizedContent.match(/TDT\+30\+([^\\+]+)\+\+\+([^\\+]+)\+\+\+([^']+)/i);
  const segundoViaje = tdt30Match ? tdt30Match[1] : null;
  let segundaNaveLloyd = null;
  let segundaNaveNombre = null;
  
  if (tdt30Match && tdt30Match[3]) {
    const naveParts = tdt30Match[3].split(':::');
    if (naveParts.length >= 2) {
      segundaNaveLloyd = naveParts[0];
      segundaNaveNombre = naveParts[1] ? naveParts[1].split(':')[0] : null;
    }
  }

  // Horarios y puertos por nave
  // TODO: Extraer LOC+9+ y LOC+11+ más cercanos a TDT+20+ y TDT+30+
  
  return {
    // Básico
    origin: origin || 'Origen desconocido',
    destination: destination || 'Destino desconocido',
    client: client || `EDI ${fileName}`,
    weight,
    status: 'Registrado desde EDI',
    
    // Detallado
    naviera: naviera || 'ONEY',
    bl,
    fechaEmision,
    puertoInicio,
    puertoEmbarque,
    puertoDescarga,
    destinoFinal,
    prepaidCollect,
    contrato,
    primerViaje,
    primeraNaveLloyd,
    primeraNaveName,
    segundoViaje,
    segundaNaveLloyd,
    segundaNaveNombre,
    rawContent: normalizedContent, // Guardar el contenido para inspección
  };
}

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

export async function uploadShipment(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Archivo EDI obligatorio' });
    }

    const content = req.file.buffer.toString('utf-8');
    const parsed = parseEdiContent(content, req.file.originalname);

    if (!parsed.origin || !parsed.destination) {
      throw new Error('No se pudo extraer origen o destino del archivo EDI');
    }

    const shipment = await addShipment(parsed);
    res.status(201).json(shipment);
  } catch (error) {
    console.error('Error al procesar archivo EDI:', error);
    res.status(500).json({
      message: 'Error al procesar el archivo EDI',
      details: error.message,
    });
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
