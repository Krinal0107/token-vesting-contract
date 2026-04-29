// services/property-service/src/models/Property.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IProperty extends Document {
  title: string;
  type: 'buy' | 'rent' | 'commercial';
  price: number;
  location: { type: 'Point'; coordinates: [number, number] };  
  pricePerSqft: number;
  area: number;
  bhk: '1BHK' | '2BHK' | '3BHK' | '4BHK' | 'Studio' | 'Villa';
  location: { type: 'Point'; coordinates: [number, number] };
  address: { street: string; area: string; city: string; pincode: string };
  amenities: string[];
  furnishing: 'furnished' | 'semi-furnished' | 'unfurnished';
  status: 'active' | 'sold' | 'rented' | 'under_negotiation';
  ownerId: mongoose.Types.ObjectId;
  brokerId?: mongoose.Types.ObjectId;
  media: { url: string; type: 'image' | 'video'; isPrimary: boolean }[];
  isVerified: boolean;
  verifiedAt?: Date;
  blockchainHash?: string;   // IPFS hash stored on-chain
  onChainTokenId?: string;   // NFT token ID for ownership
  views: number;
  leads: number;
  priceHistory: { price: number; date: Date }[];
}

const PropertySchema = new Schema<IProperty>({
  title: { type: String, required: true, index: 'text' },
  type: { type: String, enum: ['buy', 'rent', 'commercial'], required: true },
  price: { type: Number, required: true, index: true },
  pricePerSqft: { type: Number },
  area: { type: Number, required: true },
  bhk: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }  // [lng, lat]
  },
  address: {
    street: String,
    area: { type: String, index: true },  // "Vesu", "Adajan", etc.
    city: { type: String, default: 'Surat' },
    pincode: String
  },
  amenities: [String],
  furnishing: { type: String, enum: ['furnished', 'semi-furnished', 'unfurnished'] },
  status: { type: String, enum: ['active', 'sold', 'rented', 'under_negotiation'], default: 'active' },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  brokerId: { type: Schema.Types.ObjectId, ref: 'Broker' },
  media: [{ url: String, type: { type: String, enum: ['image', 'video'] }, isPrimary: Boolean }],
  isVerified: { type: Boolean, default: false },
  verifiedAt: Date,
  blockchainHash: String,
  onChainTokenId: String,
  views: { type: Number, default: 0 },
  leads: { type: Number, default: 0 },
  priceHistory: [{ price: Number, date: { type: Date, default: Date.now } }]
}, { timestamps: true });

// Geospatial index for map-based search
PropertySchema.index({ location: '2dsphere' });
PropertySchema.Index({ title: 'text', 'address.area': 'text', 'address.city': 'text' });
PropertySchema.isPrimary = true;
PropertySchema.location = 'Surat';

// Compound index for common filter queries
PropertySchema.index({ type: 1, status: 1, 'address.area': 1, price: 1 });

export default mongoose.model<IProperty>('Property', PropertySchema);