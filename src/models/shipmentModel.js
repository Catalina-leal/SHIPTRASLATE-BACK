import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema(
  {
    // Básico
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    client: { type: String, required: true },
    weight: { type: Number, default: 0 },
    status: { type: String, default: 'En preparación' },
    
    // Detallado (EDI ONE)
    naviera: { type: String },
    bl: { type: String },
    fechaEmision: { type: String },
    puertoInicio: { type: String },
    puertoEmbarque: { type: String },
    puertoDescarga: { type: String },
    destinoFinal: { type: String },
    prepaidCollect: { type: String },
    contrato: { type: String },
    primerViaje: { type: String },
    primeraNaveLloyd: { type: String },
    primeraNaveName: { type: String },
    segundoViaje: { type: String },
    segundaNaveLloyd: { type: String },
    segundaNaveNombre: { type: String },
  },
  {
    timestamps: true,
  }
);

const Shipment = mongoose.model('Shipment', shipmentSchema);

export async function getAllShipments() {
  return Shipment.find().sort({ createdAt: -1 }).exec();
}

export async function addShipment(data) {
  return Shipment.create({
    origin: data.origin,
    destination: data.destination,
    client: data.client,
    weight: data.weight || 0,
    status: data.status || 'En preparación',
    naviera: data.naviera,
    bl: data.bl,
    fechaEmision: data.fechaEmision,
    puertoInicio: data.puertoInicio,
    puertoEmbarque: data.puertoEmbarque,
    puertoDescarga: data.puertoDescarga,
    destinoFinal: data.destinoFinal,
    prepaidCollect: data.prepaidCollect,
    contrato: data.contrato,
    primerViaje: data.primerViaje,
    primeraNaveLloyd: data.primeraNaveLloyd,
    primeraNaveName: data.primeraNaveName,
    segundoViaje: data.segundoViaje,
    segundaNaveLloyd: data.segundaNaveLloyd,
    segundaNaveNombre: data.segundaNaveNombre,
  });
}

export async function findShipment(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return Shipment.findById(id).exec();
}

export async function updateShipmentData(id, updates) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return Shipment.findByIdAndUpdate(id, updates, { new: true }).exec();
}

export async function removeShipment(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return false;
  }
  const result = await Shipment.findByIdAndDelete(id).exec();
  return Boolean(result);
}
