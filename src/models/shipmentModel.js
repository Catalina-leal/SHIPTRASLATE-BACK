import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema(
  {
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    client: { type: String, required: true },
    weight: { type: Number, default: 0 },
    status: { type: String, default: 'En preparación' },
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
